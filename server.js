const express = require("express")
const { MongoClient } = require("mongodb")
const path = require("path")

const app = express()
app.use(express.json())

// CORS: allows the front-end on GitHub Pages to call this server
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*")
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS")
    res.setHeader("Access-Control-Allow-Headers", "Content-Type")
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

const port = process.env.PORT || 3000

client.connect().then(() => {
    db = client.db("afterschool")
    console.log("Connected to MongoDB")
    app.listen(port, () => {
        console.log("Server running on port " + port)
    })
})