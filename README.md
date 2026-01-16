# Pass-Gen

Modern, secure password generator with a beautiful UI.

## ✨ Features

- **Strong Passwords** - Cryptographically secure using Node.js crypto
- **Customizable** - Length (8-128), character types, exclude ambiguous chars
- **Strength Meter** - Visual weak/medium/strong indicator
- **One-Click Copy** - Instant copy to clipboard
- **Modern UI** - Glassmorphism design, animated gradients
- **Persistent** - Settings saved to localStorage
- **Mobile-Ready** - Responsive single-page layout
- **Privacy** - No passwords stored, generated on-demand

## 🚀 Quick Start

```bash
npm install
npm start
```

Visit `http://localhost:3000`

## 📦 Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start production server |
| `npm run dev` | Start with auto-reload |
| `npm test` | Run tests |

## 🔧 Tech Stack

- **Backend**: Node.js + Express
- **Frontend**: HTML + CSS + Vanilla JS
- **Testing**: Jest + Supertest

## 📁 API

### GET `/api/health`
Health check.

### GET `/api/generate`
Generate a password.

**Query params:**
- `length` (8-128) - Password length
- `uppercase` (bool) - Include A-Z
- `lowercase` (bool) - Include a-z
- `numbers` (bool) - Include 0-9
- `special` (bool) - Include special chars
- `excludeAmbiguous` (bool) - Exclude 0,O,1,l,I

**Response:**
```json
{
  "password": "Abc123!@#",
  "strength": "strong",
  "length": 10
}
```

## 🔒 Security

- Uses `crypto.randomInt()` for secure randomness
- No password logging or storage
- Full input validation

## 📄 License

ISC
