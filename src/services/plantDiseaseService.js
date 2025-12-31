// Plant Disease Detection Service for AgriConnect
const KENYAN_CROP_DISEASES = {
  'maize': [
    {
      name: 'Maize Lethal Necrosis (MLN)',
      symptoms: 'Yellow streaking on leaves, drying from leaf margins',
      treatment: 'Use certified seeds, control aphids',
      prevention: 'Plant resistant varieties, crop rotation',
      severity: 'High',
      crop: 'Maize'
    }
  ]
};

export const identifyPlantDisease = async (imageUri) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        success: true,
        plant: 'Maize',
        confidence: '85.5',
        diseases: KENYAN_CROP_DISEASES.maize,
        isRealDetection: false,
        message: 'Add Plant.id API key for real AI detection'
      });
    }, 1500);
  });
};

export default { identifyPlantDisease };
