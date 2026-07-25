import requests
import json

def test_chat():
    url = "http://localhost:8080/api/chatbot/"
    payload = {
        "patient_name": "John Doe",
        "message": "Hello",
        "history": []
    }
    headers = {"Content-Type": "application/json"}
    try:
        res = requests.post(url, json=payload, headers=headers)
        print(f"Status Code: {res.status_code}")
        print(f"Response: {res.text[:500]}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == '__main__':
    test_chat()
