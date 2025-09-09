import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { PokemonGQL, PokemonTypeGQL } from './pokemon.model';
import { POKEMON_TYPE_ICONS } from './pokemon-types';

interface RespostaGraphQL {
  data: {
    pokemon_v2_pokemon: PokemonGQL[];
  };
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {
  pokemons: PokemonGQL[] = [];
  principaisPokemons: PokemonGQL[] = [];
  pokemonsFiltrados: PokemonGQL[] = [];
  pokemonAtual?: PokemonGQL;
  indiceAtual = 0;
  textoFiltro = '';

  private graphqlUrl = 'https://beta.pokeapi.co/graphql/v1beta';

  constructor(private http: HttpClient) {
    this.buscarPokemons();
  }

  buscarPokemons() {
    const query = `
      query {
        pokemon_v2_pokemon(limit: 2000) {
          id
          name
          height
          weight
          pokemon_v2_pokemontypes {
            pokemon_v2_type { name }
          }
        }
      }
    `;

    this.http.post<RespostaGraphQL>(this.graphqlUrl, { query })
      .subscribe(resposta => {
        this.pokemons = resposta.data.pokemon_v2_pokemon;

        this.principaisPokemons = this.pokemons.filter(p => !p.name.includes('-'));

        this.pokemonsFiltrados = [...this.principaisPokemons];
        this.reiniciarParaPrimeiroPokemon();
      });
  }

  aplicarFiltro() {
    const texto = this.textoFiltro.toLowerCase().trim();

    if (!texto) {
      this.pokemonsFiltrados = [...this.principaisPokemons];
      this.indiceAtual = this.pokemons.indexOf(this.pokemonAtual!);
    } else {
      const encontrados = this.principaisPokemons.filter(p =>
        p.name.toLowerCase().includes(texto) || p.id.toString() === texto
      );

      this.pokemonsFiltrados = encontrados;

      if (encontrados.length) {
        this.pokemonAtual = encontrados[0];

        this.indiceAtual = this.pokemons.indexOf(this.pokemonAtual);
      } else {
        this.pokemonAtual = undefined;
      }
    }
  }

  resetarFiltro() {
    this.textoFiltro = '';
    this.pokemonsFiltrados = [...this.principaisPokemons];
    this.reiniciarParaPrimeiroPokemon();
  }

  proximoPokemon() {
    if (this.indiceAtual < this.pokemons.length - 1) {
      this.indiceAtual++;
      this.pokemonAtual = this.pokemons[this.indiceAtual];
    }
  }

  pokemonAnterior() {
    if (this.indiceAtual > 0) {
      this.indiceAtual--;
      this.pokemonAtual = this.pokemons[this.indiceAtual];
    }
  }


  obterClasseTipoPrincipal(pokemon: PokemonGQL | undefined): string {
    if (!pokemon || !pokemon.pokemon_v2_pokemontypes.length) return '';
    return pokemon.pokemon_v2_pokemontypes[0].pokemon_v2_type.name;
  }

  obterIconesTipos(pokemon: PokemonGQL | undefined): string[] {
    if (!pokemon || !pokemon.pokemon_v2_pokemontypes.length) return [];
    return pokemon.pokemon_v2_pokemontypes.map(
      (t: PokemonTypeGQL) => POKEMON_TYPE_ICONS[t.pokemon_v2_type.name]
    );
  }

  private reiniciarParaPrimeiroPokemon() {
    this.indiceAtual = 0;
    this.pokemonAtual = this.pokemonsFiltrados[0];
  }

  private atualizarPokemonAtual() {
    this.pokemonAtual = this.pokemonsFiltrados[this.indiceAtual];
  }
}
