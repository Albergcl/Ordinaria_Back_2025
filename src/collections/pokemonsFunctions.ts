import { ObjectId } from "mongodb";
import { getDB } from "../db/mongo";
import { OWNEDPOKEMONS_COLLECTION, POKEMONS_COLLECTION, TRAINERS_COLLECTION } from "../utils";
import { PokemonType } from "../types";

export const getPokemons = async (page?: number, size?: number) => {
    const db = getDB();
    page = page || 1;
    size = size || 10;
    return await db.collection(POKEMONS_COLLECTION).find().skip((page - 1) * size).limit(size).toArray();
}

export const getPokemonById = async (id: string) => {
    const db = getDB();
    return await db.collection(POKEMONS_COLLECTION).findOne({ _id: new ObjectId(id) });
}

export const createPokemon = async (name: string, description: string, height: number, weight: number, types: PokemonType[]) => {
    const db = getDB();

    const result = await db.collection(POKEMONS_COLLECTION).insertOne({
        name,
        description,
        height,
        weight,
        types
    });

    return result.insertedId.toString();
}

export const addPokemonToTrainer = async (trainerId: string, pokemonId: string, nickname?: string) => {
    const db = getDB();



    const pokemon = await db.collection(POKEMONS_COLLECTION).findOne({ _id: new ObjectId(pokemonId) });
    if (!pokemon) throw new Error ("Pokemon not found");

    const result = await db.collection(OWNEDPOKEMONS_COLLECTION).insertOne({
        pokemon: new ObjectId(pokemonId),
        nickname: nickname || pokemon.name,
        attack: Math.floor(Math.random() * 100),
        defense: Math.floor(Math.random() * 100),
        speed: Math.floor(Math.random() * 100),
        special: Math.floor(Math.random() * 100),
        level: 1
    });

    const newPokemon = await getPokemonById(result.insertedId.toString());

    await db.collection(TRAINERS_COLLECTION).updateOne(
        { _id: new ObjectId(trainerId) },
        { $addToSet: { pokemons: result.insertedId } }
    );

    return newPokemon;
}

/*
ME DA ERROR EN EL $pull

export const removePokemonFromTrainer = async (trainerId: string, ownedPokemonId: string) => {
    const db = getDB();

    const result = await db.collection(TRAINERS_COLLECTION).updateOne(
        { _id: new ObjectId(trainerId) },
        { $pull: { pokemons: new ObjectId(ownedPokemonId) } }
    );

    if (result.modifiedCount === 0) throw new Error("Owned Pokemon not found for this trainer");

    await db.collection(OWNEDPOKEMONS_COLLECTION).deleteOne({ _id: new ObjectId(ownedPokemonId) });

    return await db.collection(TRAINERS_COLLECTION).findOne({ _id: new ObjectId(trainerId) });
}
*/