import sql from "../config/db.js";
import { clerkClient } from "@clerk/express";


export const getUserPlan = async (req, res) => {

    const { userId, has } = req.auth();

    const hasPremiumPlan = await has({ plan: 'premium' })

    const user = await clerkClient.users.getUser(userId);

    const freeUsage = user.privateMetadata.free_usage || 0;

    const plan = hasPremiumPlan ? 'premium' : 'free';

    // console.log("Plan", user.privateMetadata, "Free Usage for user", userId, "is", freeUsage);

    res.json({ success: true, plan, freeUsage });

};


export const getUserCreations = async (req, res) => {

    try {

        const { userId } = req.auth();

        const creations = await sql`SELECT * FROM creations WHERE user_id = ${userId} ORDER BY created_at DESC`;

        res.json({ success: true, creations });

    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching user creations", error: error.message });
    }
}


export const getPublishedCreations = async (req, res) => {

    try {

        const creations = await sql`SELECT * FROM creations WHERE publish = true ORDER BY created_at DESC`;

        res.json({ success: true, creations });

    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching published creations", error: error.message });
    }
}


export const toggleLikeCreation = async (req, res) => {

    try {

        const { userId } = req.auth();
        const { creationId } = req.body;

        const [creation] = await sql`SELECT * FROM creations WHERE id = ${creationId}`;

        if (!creation) {
            return res.status(404).json({ success: false, message: "Creation not found" });
        }

        const currentLikes = creation.likes;
        const userIdStr = userId.toString();

        let updatedLikes;
        let message;

        if (currentLikes.includes(userIdStr)) {
            updatedLikes = currentLikes.filter((user) => user !== userIdStr);
            message = "Creation unliked";
        } else {
            updatedLikes = [...currentLikes, userIdStr];
            message = "Creation liked";
        }

        const formattedLikes = `{${updatedLikes.join(",")}}`;

        await sql`UPDATE creations SET likes = ${formattedLikes}::text[] WHERE id = ${creationId}`;

        res.json({ success: true, message });

    } catch (error) {
        res.status(500).json({ success: false, message: "Error toggling like", error: error.message });
    }
}




