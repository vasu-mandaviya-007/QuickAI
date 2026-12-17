// src/services/image-generation/factory.js
// const generateHuggingFaceImage = require('./huggingface');
// const generateGeminiImage = require('./gemini');
// const generateClipdropImage = require('./clipdrop');

import { generateClipdropImage } from './clipdrop.js';
import { generateGeminiImage } from './gemini.js';
import { generateHuggingFaceImage } from './huggingFace.js';


const modelMap = {
    'huggingface': generateHuggingFaceImage,
    'gemini': generateGeminiImage, 
    'clipdrop': generateClipdropImage
};

export const getModelFunction = (modelName) => {

    const generateFunction = modelMap[modelName.toLowerCase()];

    if (!generateFunction) {
        throw new Error(`Unsupported model selected: ${modelName}`);
    }

    return generateFunction;
};

