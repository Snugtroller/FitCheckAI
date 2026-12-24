# fitcheck.: AI virtual try-on fashion app

FitCheck AI is a React Native + Expo fashion app. You browse clothing, pick a product, upload a photo of yourself, and get an **AI virtual try-on** preview of the garment on you.

> **Project status:** this is a sample app. Its focus is the core feature, **AI virtual try-on**, built end to end: photo upload, the FastAPI backend and a real Hugging Face model. Other parts of the app are still in progress, including login and signup, profile, wardrobe, checkout and the size guide.

> Try-on is a visual preview only. It does not guarantee garment fit or sizing.

## Features

- Product catalogue and product detail pages (colour an size selection)
- Photo picker using the gallery
- AI try-on screen with upload and generating states, a **Try-on / Original** comparison, retry, and **Delete photo & close**
- A FastAPI backend that validates images, runs try-on jobs and serves results privately
- Two backend providers:
  - **Hugging Face** uses the [IDM-VTON](https://huggingface.co/spaces/yisol/IDM-VTON) Space for real AI try-on, free on ZeroGPU
  - **Mock** returns clearly labelled test output (*not* AI) for development

## Project structure

```text
FitCheckAI/                 ← project folder
├── FitCheckAI/             ← this Expo app (git repository)
│   ├── src/
│   │   ├── app/            # screens (Expo Router)
│   │   │   ├── index.tsx, login.tsx, Signup.tsx, forgot-password.tsx, home.tsx
│   │   │   ├── product/[id].tsx   # product details plus "Try on with AI"
│   │   │   └── try-on.tsx         # try-on result screen
│   │   ├── constants/products.ts  # product catalogue (IDs match the backend)
│   │   ├── hooks/                 # imagePicker.tsx, useTryOn.ts
│   │   └── lib/api.ts             # backend API client (upload and polling)
│   └── .env.example
└── Backend/                # FastAPI backend (Python)
    ├── app/
    │   ├── main.py                 # GET / and GET /health
    │   ├── catalogue.py            # product ID → garment image
    │   ├── routes/tryon.py         # /api/tryon endpoints
    │   ├── services/               # image validation, storage, try-on jobs
    │   │   └── providers/          # mock.py, huggingface.py
    │   └── jobs/store.py           # in-memory job store
    ├── tests/
    ├── requirements.txt
    └── .env.example
```

## Requirements

- Node.js and npm
- Python 3.12
- The **Expo Go** app on your phone, with the phone and laptop on the same Wi-Fi or hotspot
- A free [Hugging Face](https://huggingface.co) account, only needed for real AI try-on

No local GPU is needed. AI inference runs on Hugging Face.

## 1. Backend setup (Windows PowerShell)

```powershell
cd Backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `Backend/.env`:

```env
TRYON_PROVIDER=huggingface    # or "mock" for test output
HF_TOKEN=hf_your_read_token   # from https://huggingface.co/settings/tokens
```

Run it. Use the venv's Python so the right packages load:

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- API docs: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health shows the active provider
- Tests: `.\venv\Scripts\python.exe -m pytest -q`

Restart the server after changing `.env`.

## 2. App setup

```powershell
cd FitCheckAI
npm install
Copy-Item .env.example .env.local
```

In `.env.local`, set your laptop's IP address. Find it with `ipconfig` → **IPv4 Address**.

```env
EXPO_PUBLIC_API_URL=http://192.168.x.x:8000
```

- Android emulator: use `http://10.0.2.2:8000`
- The IP changes when you switch networks. Update `.env.local` and restart with `npx expo start -c`.

Start the app and scan the QR code with Expo Go:

```powershell
npx expo start -c
```

## API

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Status and active provider (never shows secrets) |
| POST | `/api/tryon` | multipart: `person_image` + `product_id` (or `garment_image`). Returns **202** with a job |
| GET | `/api/tryon/{job_id}` | `queued` / `processing` / `completed` / `failed`, plus `mock` flag and `result_url` |
| GET | `/api/tryon/{job_id}/result` | The result image |
| DELETE | `/api/tryon/{job_id}` | Deletes the uploaded photo and result |

## Troubleshooting

| Problem | Fix |
|---|---|
| "Backend URL is not set" | Create `.env.local` with `EXPO_PUBLIC_API_URL`, then run `npx expo start -c` |
| "Can't reach the FitCheck server" | Backend running with `--host 0.0.0.0`? Same Wi-Fi? Does `http://<IP>:8000/health` open in the phone's browser? Is Windows Firewall allowing port 8000? |
| `/health` says `mock` | Settings go in `Backend/.env`, not `.env.example`. Restart uvicorn |
| `No module named 'gradio_client'` | The server is running on the wrong Python. Start it with `.\venv\Scripts\python.exe -m uvicorn …` |
| "Free AI quota used up" | The ZeroGPU daily quota (about 5 GPU minutes a day on a free account) is used up. It resets 24 hours after first use |

## Limitations

- **IDM-VTON works best with upper-body garments** (shirts, tops). Trousers and dresses give poor results.
- **Licence:** IDM-VTON is **CC BY-NC-SA 4.0**, which means non-commercial use only. Commercial use needs a different model or licence.
- **No login yet.** Anyone who knows a job ID can view or delete that job. Add authentication before deploying.
- Jobs are stored in memory and lost when the backend restarts. Files are stored locally in `Backend/uploads` and `Backend/outputs`.

## Privacy

- Photos are checked to be real images, saved under random names, and stripped of EXIF/GPS data.
- Photos are never served from a public folder.
- Users can delete their photo and result from the try-on screen.
- Never commit `.env` or `.env.local`. They contain your token and IP.
