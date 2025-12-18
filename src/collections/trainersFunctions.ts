import bcrypt from "bcryptjs";
import { getDB } from "../db/mongo";
import { TRAINERS_COLLECTION } from "../utils";

export const createTrainer = async (name: string, password: string) => {
    const db = getDB();

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await db.collection(TRAINERS_COLLECTION).insertOne({
        name,
        password: passwordHash,
        pokemons: []
    });

    return result.insertedId.toString();
}

export const validateTrainer = async (name: string, password: string) => {
    const db = getDB();

    const trainer = await db.collection(TRAINERS_COLLECTION).findOne({ name });
    if(!trainer) return null;

    const isPasswordValid = await bcrypt.compare(password, trainer.password);
    if(!isPasswordValid) return null;
    return trainer;
}