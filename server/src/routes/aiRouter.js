import express from "express";
import { auth } from "../middlewares/Auth.js";
import { clipdropRemoveImageBackground, generateArticle,getImagesGalary, generateBlogTitle, removeImageBackground, removeImageObject, resumeReview, generateVideo } from "../controllers/aiController.js";
import { upload } from "../config/multer.js";
import { generateImage } from "../controllers/imageController.js";
import { generateCode } from "../controllers/codeController.js";
import { generateAudio } from "../controllers/speechController.js";


const aiRouter = express.Router(); 

aiRouter.post("/generate-article", auth, generateArticle);

aiRouter.post("/generate-blog-title", auth, generateBlogTitle);

aiRouter.post("/generate-image", auth, generateImage); 

aiRouter.post("/generate-video", auth, generateVideo);

aiRouter.post("/generate-speech", auth, generateAudio);

aiRouter.post("/generate-code",auth, generateCode);

aiRouter.post("/remove-image-background", upload.single('image'), auth, removeImageBackground);

aiRouter.post("/clipdrop-remove-image-background", upload.single('image'), auth, clipdropRemoveImageBackground);

aiRouter.post("/remove-image-object", upload.single('image'), auth, removeImageObject);

aiRouter.post("/resume-review", upload.single('resume'), auth, resumeReview);

aiRouter.post("/image-galary", getImagesGalary); 


export default aiRouter;