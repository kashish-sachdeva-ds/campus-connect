"""Optional: compare 100 separate calls with ONE batch call."""
import json
import os
import time
import urllib.request

from data import make_data

BASE = os.getenv('ML_URL', 'http://localhost:8000')


def post(path, body):
    req = urllib.request.Request(
        BASE + path,
        data=json.dumps(body).encode(),
        headers={'Content-Type': 'application/json'},
    )
    with urllib.request.urlopen(req) as res:
        return json.loads(res.read())


X, _ = make_data(100, seed=5)
students = [
    {
        'cgpa': float(r[0]),
        'internships': int(r[1]),
        'projects': int(r[2]),
        'coding_score': float(r[3]),
    }
    for r in X
]

start = time.perf_counter()
for s in students:
    post('/predict', s)
one_by_one = time.perf_counter() - start

start = time.perf_counter()
post('/predict/batch', {'students': students})
batch = time.perf_counter() - start

print(f'100 separate calls: {one_by_one * 1000:7.0f} ms')
print(f'1 batch call:       {batch * 1000:7.0f} ms')
print(f'Batch is about {one_by_one / batch:.0f} times faster')
