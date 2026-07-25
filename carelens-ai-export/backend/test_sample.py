import requests

def test_sample():
    url = "http://localhost:8080/api/reports/analyze-sample/sample_1"
    print(f"Testing {url}")
    try:
        res = requests.post(url)
        print(f"Status Code: {res.status_code}")
        print(f"Response: {res.text[:500]}")
    except Exception as e:
        print(f"Failed: {e}")

if __name__ == '__main__':
    test_sample()
