import { IResolvers } from "@graphql-tools/utils";
import { signToken } from "../auth";
import { getDB } from "../db/mongo";
import { ObjectId } from "mongodb";
import { addPokemonToTrainer, createPokemon, getPokemonById, getPokemons } from "../collections/pokemonsFunctions";
import { createTrainer, validateTrainer } from "../collections/trainersFunctions";
import { OwnedPokemon, Trainer } from "../types";
import { POKEMONS_COLLECTION } from "../utils";




export const resolvers: IResolvers = {

    Trainer: {
        pokemons: async (parent: Trainer) => {
            const db = getDB();
            const pokemonIds = parent.pokemons;
            if(!pokemonIds) return [];
            const objectIds = pokemonIds.map((id) => new ObjectId(id));
            return db.collection(POKEMONS_COLLECTION).find({ _id: { $in: objectIds } }).toArray();
        }
    },
    

    OwnedPokemon: {
        pokemon: async (parent: OwnedPokemon) => {
            return await getPokemonById(parent.pokemon.toString());
        }
    },


    Query: {
        me: async (_, __, { trainer }) => {
            if(!trainer) return null;
            return {
                _id: trainer._id.toString(),
                ...trainer
            }
        },

        pokemons: async (_, {page, size}) => {
            return await getPokemons(page, size);
        },

        pokemon: async (_, { id }) => {
            return await getPokemonById(id);
        }
    },


    Mutation: {
        startJourney: async (_, { name, password }) => {
            const idTrainer = await createTrainer(name, password);
            return signToken(idTrainer);
        },

        login: async (_, { name, password }) => {
            const trainer = await validateTrainer(name, password);
            if (!trainer) throw new Error("Invalid credentials");
            return signToken(trainer._id.toString());
        },

        createPokemon: async (_, { name, description, height, weight, types }) => {
            return await createPokemon(name, description, height, weight, types);
        },

        catchPokemon: async (_, { pokemonId, nickname }, { trainer }) => {
            if(!trainer) throw new Error("Not authenticated");
            return await addPokemonToTrainer(pokemonId, trainer._id.toString());
        },

        freePokemon: async (_, { ownedPokemonId }, { trainer }) => {
            if(!trainer) throw new Error("Not authenticated");

        }
    }
}