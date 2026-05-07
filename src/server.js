import express from "express"
import "dotenv/config"
import { ENV } from "./config/env.js"
import { db } from "./config/db.js"
import { favoritesTable } from "./db/schema.js"
import { eq,and } from "drizzle-orm"

const app = express()
app.use(express.json())
const PORT = ENV.PORT || 8000

app.get("/api/health",(req,res)=>{
    res.status(200).json({success:true})
})

app.post("/api/favorites", async (req,res)=>{
    try {
        const {userId, recipeId, title, image, cookTime, servings} = req.body;

        if (!userId || !recipeId || !title || !image || !cookTime || !servings){
             return res.status(400).json({error:"Filed is miissing"})
            }

           const newFavorite =  await db.insert(favoritesTable).values({
                userId,
                recipeId,
                title,
                image,
                cookTime,
                servings
            }).returning()
            res.status(201).json(newFavorite[0])

    } catch (error) {
        console.log("error adding favorite", error)
        res.status(500).json({error:"something went wrong"})
    }
})

app.delete("/api/favorites/:userId/:recipeId", async(req,res)=>{
    try {
        const {userId,recipeId} = req.params;
        await db.delete(favoritesTable).where(
            and(eq(favoritesTable.userId,userId),eq(favoritesTable.recipeId, parseInt(recipeId)))
        )
        res.status(200).json({message: "Deleted Favorite"})
    } catch (error) {
        console.log("error in deleting favorite",error)
    }
})

app.get("/api/favorites/:userId", async(req,res)=>{
    try {
        const {userId} = req.params;
        const userFavorite = await db.select().from(favoritesTable).where(eq(favoritesTable.userId,userId))
        res.json(userFavorite)
    } catch (error) {
         console.log("error in getting favorite",error)
    }
})


app.listen(PORT, ()=>{
    console.log(`Server is running on :${PORT}` )
})