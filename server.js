const express = require("express")
const { MongoClient, ObjectId } = require("mongodb")
const path = require("path")

const app = express()
app.use(express.json())

// CORS: allows the front-end on GitHub Pages to call this server
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*")
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS")
    res.setHeader("Access-Control-Allow-Headers", "Content-Type")
    if (req.method === "OPTIONS") {
        return res.sendStatus(200)
    }
    next()
})

// Logger middleware: // logs the time, method and URL of every request so I can see them in Render
app.use((req, res, next) => {
    console.log(new Date().toISOString() + " " + req.method + " " + req.url)
    next()
})

// Static file middleware: returns lesson images
app.use("/images", express.static(path.join(__dirname, "images")))

// If the image wasn't found above, send an error message
app.use("/images", (req, res) => {
    res.status(404).json({ error: "Image not found" })
})

// Connect to MongoDB Atlas
const client = new MongoClient(process.env.MONGODB_URI)
let db

// GET /lessons: returns all lessons as JSON
app.get("/lessons", async (req, res) => {
    try {
        const lessons = await db.collection("lesson").find({}).toArray()
        res.json(lessons)
    } catch (err) {
        res.status(500).json({ error: "Could not get lessons" })
    }
})

// POST /orders: saves a new order to the "order" collection
app.post("/orders", async (req, res) => {
    try {
        const { name, phone, lessonIDs, spaces } = req.body

        if (!name || !/^[A-Za-z ]+$/.test(name)) {
            return res.status(400).json({ error: "Name must be letters only" })
        }
        if (!phone || !/^[0-9]+$/.test(phone)) {
            return res.status(400).json({ error: "Phone must be numbers only" })
        }
        if (!Array.isArray(lessonIDs) || lessonIDs.length === 0 || !spaces) {
            return res.status(400).json({ error: "Order must include lessonIDs and spaces" })
        }

        const result = await db.collection("order").insertOne({ name, phone, lessonIDs, spaces })
        res.status(201).json({ message: "Order saved", id: result.insertedId })
    } catch (err) {
        res.status(500).json({ error: "Could not save order" })
    }
})

// PUT /lessons/:id: updates any attribute of a lesson
app.put("/lessons/:id", async (req, res) => {
    try {
        const result = await db.collection("lesson").updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: req.body }
        )
        if (result.matchedCount === 0) {
            return res.status(404).json({ error: "Lesson not found" })
        }
        res.json({ message: "Lesson updated" })
    } catch (err) {
        res.status(500).json({ error: "Could not update lesson" })
    }
})

// GET /search?q=...: finds lessons where topic, location, price or space contains the search text
app.get("/search", async (req, res) => {
    try {
        const q = req.query.q || ""
        const lessons = await db.collection("lesson").find({
            $or: [
                { topic: { $regex: q, $options: "i" } },
                { location: { $regex: q, $options: "i" } },
                { $expr: { $regexMatch: { input: { $toString: "$price" }, regex: q, options: "i" } } },
                { $expr: { $regexMatch: { input: { $toString: "$space" }, regex: q, options: "i" } } }
            ]
        }).toArray()
        res.json(lessons)
    } catch (err) {
        res.status(500).json({ error: "Search failed" })
    }
})

// GET /enrolment/:lessonid: returns how many spaces have been bought for a lesson
app.get("/enrolment/:lessonid", async (req, res) => {
    try {
        const lessonId = req.params.lessonid
        const orders = await db.collection("order").find({ lessonIDs: lessonId }).toArray()

        let enrolment = 0
        orders.forEach(order => {
            order.lessonIDs.forEach(id => {
                if (id === lessonId) enrolment++
            })
        })

        res.json({ lessonId: lessonId, enrolment: enrolment })
    } catch (err) {
        res.status(500).json({ error: "Could not get enrolment" })
    }
})

// GET /teachers: returns all teachers with the ids of the lessons they teach
app.get("/teachers", async (req, res) => {
    try {
        const teachers = await db.collection("teacher").find({}).toArray()
        res.json(teachers)
    } catch (err) {
        res.status(500).json({ error: "Could not get teachers" })
    }
})

const port = process.env.PORT || 3000

client.connect().then(() => {
    db = client.db("afterschool")
    console.log("Connected to MongoDB")
    app.listen(port, () => {
        console.log("Server running on port " + port)
    })
})