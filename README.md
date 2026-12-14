# After School Classes – Back-End (CST3144)

Express.js REST API for the After School Classes app, using MongoDB Atlas with the native Node.js driver.

## Links

- **Vue.js App – GitHub repository:** https://github.com/snaj01/after-school-frontend
- **Vue.js App – GitHub Pages:** https://snaj01.github.io/after-school-frontend/
- **Express.js App – GitHub repository:** https://github.com/snaj01/after-school-backend
- **Express.js App – Render (all lessons):** https://m00768217-after-school.onrender.com/lessons

## Folders

- `images/` – lesson images served by the static file middleware
- `exports/` – MongoDB collections exported from Atlas (lesson, order, teacher)
- `postman/` – Postman collection with the API requests


## API routes

| Method | Route | What it does |
|---|---|---|
| GET | `/lessons` | Returns all lessons as JSON |
| POST | `/orders` | Saves a new order (name, phone, lessonIDs, spaces) after validating it |
| PUT | `/lessons/:id` | Updates any field of a lesson, e.g. `{ "space": 3 }` |
| GET | `/search?q=text` | Finds lessons where topic, location, price or space contains the text |
| GET | `/enrolment/:lessonid` | Returns how many spaces have been bought for a lesson |
| GET | `/teachers` | Returns all teachers and the ids of the lessons they teach |
| GET | `/images/:file` | Returns a lesson image, or an error message if it doesn't exist |

## Middleware

- **Logger** – prints the time, method and URL of every request to the console (visible in the Render logs)
- **Static files** – serves images from the `images` folder, with a JSON error if the file is not found
- **CORS** – allows the front-end on GitHub Pages to call this API