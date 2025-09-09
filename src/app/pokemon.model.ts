export interface PokemonTypeGQL {
  pokemon_v2_type: {
    name: string;
  };
}

export interface PokemonGQL {
  id: number;
  name: string;
  height: number;
  weight: number;
  pokemon_v2_pokemontypes: PokemonTypeGQL[];
}

