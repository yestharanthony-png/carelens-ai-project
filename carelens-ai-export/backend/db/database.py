import os
import json
import sqlite3
import logging
from typing import Dict, Any, List, Optional
from datetime import datetime
from config import settings

logger = logging.getLogger("meditwin.db")

class SQLiteStore:
    """Zero-setup, persistent SQLite database for MEDITWIN AI Health Memory Vault."""
    def __init__(self, db_path: str = "meditwin.db"):
        self.db_path = db_path
        self._init_db()

    def get_connection(self):
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self):
        """Initializes tables for SQLite persistence."""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS collections (
                        id TEXT PRIMARY KEY,
                        collection TEXT NOT NULL,
                        data TEXT NOT NULL,
                        created_at TEXT NOT NULL,
                        updated_at TEXT NOT NULL
                    )
                """)
                cursor.execute("CREATE INDEX IF NOT EXISTS idx_collection ON collections(collection);")
                conn.commit()
            logger.info(f"SQLite database initialized at {self.db_path}")
        except Exception as e:
            logger.error(f"Error initializing SQLite DB: {e}")

    def insert_one(self, collection: str, doc: Dict[str, Any]) -> str:
        doc_id = doc.get("_id") or doc.get("id") or doc.get("report_id") or f"{collection}_{int(datetime.now().timestamp() * 1000)}"
        doc["_id"] = str(doc_id)
        now_str = datetime.now().isoformat()
        if "created_at" not in doc:
            doc["created_at"] = now_str
        doc["updated_at"] = now_str

        data_json = json.dumps(doc, default=str)

        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT OR REPLACE INTO collections (id, collection, data, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?)
            """, (str(doc_id), collection, data_json, doc["created_at"], doc["updated_at"]))
            conn.commit()
        return str(doc_id)

    def find_one(self, collection: str, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        items = self.find(collection, query, limit=1)
        return items[0] if items else None

    def find(self, collection: str, query: Dict[str, Any] = None, limit: int = 50) -> List[Dict[str, Any]]:
        results = []
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT data FROM collections WHERE collection = ? ORDER BY created_at DESC LIMIT ?", (collection, limit))
            rows = cursor.fetchall()
            for row in rows:
                doc = json.loads(row["data"])
                if query:
                    match = True
                    for k, v in query.items():
                        if doc.get(k) != v:
                            match = False
                            break
                    if match:
                        results.append(doc)
                else:
                    results.append(doc)
        return results

    def update_one(self, collection: str, query: Dict[str, Any], update_data: Dict[str, Any]):
        item = self.find_one(collection, query)
        if item:
            item.update(update_data)
            self.insert_one(collection, item)

# Global database manager supporting SQLite primary + Mongo optional upgrade
class DatabaseManager:
    def __init__(self):
        self.use_mongo = False
        self.client = None
        self.db = None
        self.sqlite_store = SQLiteStore(settings.SQLITE_DB_PATH)
        
        if settings.MONGODB_URI:
            try:
                from pymongo import MongoClient
                self.client = MongoClient(settings.MONGODB_URI, serverSelectionTimeoutMS=3000)
                self.client.admin.command('ping')
                self.db = self.client[settings.DATABASE_NAME]
                self.use_mongo = True
                logger.info("Connected to MongoDB Atlas successfully!")
            except Exception as e:
                logger.warning(f"MongoDB Atlas connection failed ({e}). Defaulting to persistent SQLite DB.")
                self.use_mongo = False

    def insert(self, collection: str, doc: Dict[str, Any]) -> str:
        if self.use_mongo and self.db is not None:
            try:
                res = self.db[collection].insert_one(doc)
                return str(res.inserted_id)
            except Exception as e:
                logger.error(f"Mongo insert error: {e}")
        return self.sqlite_store.insert_one(collection, doc)

    def get_all(self, collection: str, query: Dict[str, Any] = None, limit: int = 50) -> List[Dict[str, Any]]:
        if self.use_mongo and self.db is not None:
            try:
                cursor = self.db[collection].find(query or {}).sort("_id", -1).limit(limit)
                results = []
                for item in cursor:
                    item["_id"] = str(item["_id"])
                    results.append(item)
                return results
            except Exception as e:
                logger.error(f"Mongo find error: {e}")
        return self.sqlite_store.find(collection, query, limit)

    def find_one(self, collection: str, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        items = self.get_all(collection, query, limit=1)
        return items[0] if items else None

    def get_by_id(self, collection: str, item_id: str) -> Optional[Dict[str, Any]]:
        if self.use_mongo and self.db is not None:
            try:
                from bson.objectid import ObjectId
                item = self.db[collection].find_one({"_id": ObjectId(item_id)})
                if item:
                    item["_id"] = str(item["_id"])
                    return item
            except Exception:
                pass
        return self.sqlite_store.find_one(collection, {"_id": item_id}) or self.sqlite_store.find_one(collection, {"report_id": item_id})

    def update(self, collection: str, query: Dict[str, Any], update_data: Dict[str, Any]):
        if self.use_mongo and self.db is not None:
            try:
                self.db[collection].update_one(query, {"$set": update_data})
            except Exception as e:
                logger.error(f"Mongo update error: {e}")
        self.sqlite_store.update_one(collection, query, update_data)

db_manager = DatabaseManager()
