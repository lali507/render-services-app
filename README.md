# render-services-app

שרת Node.js (Express) שמחזיר ב-JSON את רשימת השירותים (אפליקציות) בחשבון Render, באמצעות ה-API של Render.

## איך זה עובד

- השרת קורא ל-`GET https://api.render.com/v1/services` עם מפתח API של Render (`RENDER_API_KEY`).
- אם יש יותר מ-100 שירותים, השרת עובר על כל הדפים (pagination לפי `cursor`).
- מכל שירות מוחזרים רק השדות החשובים: `id`, `name`, `type`, `suspended`, `url`, `repo`, `branch`, `createdAt`, `updatedAt`.
- מפתח ה-Render נשמר רק בשרת, כמשתנה סביבה, ולא נחשף ללקוח.
- הנקודה `/services` מוגנת במפתח גישה נפרד (`APP_ACCESS_KEY`), כך שלא כל מי שמכיר את הכתובת יכול לראות את רשימת השירותים.

## הרצה מקומית

דרישות: Node.js 18 ומעלה.

```bash
npm install
cp .env.example .env     # ולמלא את הערכים בקובץ .env
npm start
```

השרת עולה בכתובת http://localhost:3000

## משתני סביבה

| משתנה | תיאור |
|---|---|
| `RENDER_API_KEY` | מפתח API של Render. מספיקה הרשאת Read ל-Services. |
| `APP_ACCESS_KEY` | מפתח הגישה שהלקוח צריך לשלוח כדי לקרוא ל-`/services`. |
| `PORT` | פורט השרת (ברירת מחדל 3000, ב-Render נקבע אוטומטית). |

## נקודות קצה (Endpoints)

### `GET /`
תיאור קצר של ה-API.

### `GET /services`
מחזיר את רשימת השירותים. צריך לשלוח את מפתח הגישה באחת משתי הדרכים:

```bash
# בכותרת
curl -H "x-api-key: <APP_ACCESS_KEY>" http://localhost:3000/services

# או בכתובת (נוח לבדיקה בדפדפן)
http://localhost:3000/services?key=<APP_ACCESS_KEY>
```

תשובה לדוגמה:

```json
{
  "count": 1,
  "services": [
    {
      "id": "srv-xxxxxxxx",
      "name": "TodoApiServer",
      "type": "web_service",
      "suspended": "not_suspended",
      "url": "https://todoapiserver.onrender.com",
      "repo": "https://github.com/lali507/TodoApi",
      "branch": "master",
      "createdAt": "2026-11-29T20:38:48.286815Z",
      "updatedAt": "2026-11-29T20:40:17.784236Z"
    }
  ]
}
```

קודי שגיאה:

| קוד | מתי |
|---|---|
| `401` | מפתח הגישה חסר או שגוי |
| `500` | חסר משתנה סביבה בשרת (`RENDER_API_KEY` או `APP_ACCESS_KEY`) |
| `502` | הקריאה ל-API של Render נכשלה |

## פריסה ל-Render

1. New → Web Service, ולבחור את הריפוזיטורי הזה.
2. Build command: `npm install`
3. Start command: `npm start`
4. ב-Environment להגדיר את `RENDER_API_KEY` ואת `APP_ACCESS_KEY`.
