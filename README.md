# רישום נסיעות ברכב

דף סטטי (`index.html`) שרושם שם ויעד לתוך Google Sheet בשם **"רישום נסיעות"** בתיקיית ה-Drive.

```
index.html  --POST-->  Apps Script Web App  --appendRow-->  Google Sheet
```

## הגדרה חד-פעמית

1. נכנסים ל-https://script.google.com ויוצרים **New project**.
2. מדביקים את התוכן של `apps-script/Code.gs` במקום הקוד הקיים ושומרים.
3. **Deploy > New deployment**, ובוחרים סוג **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. מאשרים את ההרשאות (Advanced > Go to project) ומעתיקים את ה-**Web app URL**.
5. ב-`index.html` מחליפים את `PASTE_WEB_APP_URL_HERE` ב-URL שהעתקתם.

בדיקה: פתיחת ה-URL בדפדפן מחזירה `{"ok":true,"status":"running"}`.

## אירוח

הדף סטטי, ולכן אפשר לארח אותו ב-GitHub Pages, ב-Netlify או בכל שרת. גם פתיחה מקומית של הקובץ עובדת.

## הערות

- אחרי שינוי ב-Code.gs צריך לפרסם מחדש: **Deploy > Manage deployments > Edit > New version**. כך ה-URL נשאר אותו URL.
- השם נשמר בדפדפן (localStorage), כך שבפעם הבאה ממלאים רק את היעד.
- ה-URL ציבורי, ולכן כל מי שיש לו אותו יכול לשלוח שורות.
