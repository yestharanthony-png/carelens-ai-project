import requests

def test_twin():
    url = "http://localhost:8080/api/patients/John%20Doe/twin"
    print(f"Testing {url}")
    try:
        res = requests.get(url)
        print(f"Status Code: {res.status_code}")
        print(f"Response: {res.text[:500]}")
    except Exception as e:
        print(f"Failed: {e}")

if __name__ == '__main__':
    test_twin()
