// Conexión a MongoDB Atlas (igual que en el proyecto base del profe).
import mongoose from 'mongoose';

const connectionMongoDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || process.env.MONGO);
    console.log('Conexión a MongoDB exitosa');
  } catch (error) {
    console.log(`ERROR: ${error.message}`);
    process.exit(1); // sin base de datos no tiene caso seguir
  }
};

export default connectionMongoDB;
