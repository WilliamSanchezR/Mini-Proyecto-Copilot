const imageEl = document.getElementById("pokemon-image");
const nameEl = document.getElementById("pokemon-name");
const typeEl = document.getElementById("pokemon-type");
const prevButton = document.getElementById("prev-button");
const randomButton = document.getElementById("random-button");
const nextButton = document.getElementById("next-button");
const mainEl = document.querySelector(".go");
const cardEl = document.querySelector(".go-card");
const statFills = Array.from(document.querySelectorAll("[data-stat]"));
const statValues = Array.from(document.querySelectorAll("[data-stat-value]"));

let currentId = 1;
const minId = 1;
const maxId = 1010;
const maxStatValue = 200;
const statOrder = ["hp", "attack", "defense", "special-attack", "special-defense", "speed"];
const typeClasses = [
	"type-fire",
	"type-water",
	"type-grass",
	"type-electric",
	"type-psychic",
	"type-ice",
	"type-dragon",
	"type-dark",
	"type-fairy",
	"type-fighting",
	"type-flying",
	"type-poison",
	"type-ground",
	"type-rock",
	"type-bug",
	"type-ghost",
	"type-steel",
	"type-normal",
];

const statFillByName = statFills.reduce((acc, el) => {
	acc[el.dataset.stat] = el;
	return acc;
}, {});

const statValueByName = statValues.reduce((acc, el) => {
	acc[el.dataset.statValue] = el;
	return acc;
}, {});

const formatName = (name) => name.replace(/-/g, " ");

const setLoadingState = (isLoading) => {
	prevButton.disabled = isLoading || currentId <= minId;
	randomButton.disabled = isLoading;
	nextButton.disabled = isLoading || currentId >= maxId;
};

const updateUI = (pokemon) => {
	const officialArtwork = pokemon.sprites?.other?.["official-artwork"]?.front_default;
	const fallbackSprite = pokemon.sprites?.front_default;
	const animatedSprite = pokemon.sprites?.versions?.["generation-v"]?.["black-white"]?.animated?.front_default;
	const imageUrl = animatedSprite || officialArtwork || fallbackSprite || "";

	imageEl.src = imageUrl;
	imageEl.alt = pokemon.name ? `Imagen de ${pokemon.name}` : "Imagen no disponible";
	nameEl.textContent = formatName(pokemon.name || "Desconocido");

	const firstType = pokemon.types?.[0]?.type?.name || "desconocido";
	typeEl.textContent = formatName(firstType);

	if (cardEl) {
		cardEl.classList.remove(...typeClasses);
		if (firstType !== "desconocido") {
			cardEl.classList.add(`type-${firstType}`);
		}
	}

	if (mainEl) {
		mainEl.classList.remove(...typeClasses);
		if (firstType !== "desconocido") {
			mainEl.classList.add(`type-${firstType}`);
		}
	}

	const statsMap = pokemon.stats?.reduce((acc, stat) => {
		acc[stat.stat.name] = stat.base_stat;
		return acc;
	}, {}) || {};

	statOrder.forEach((statName) => {
		const value = statsMap[statName] ?? 0;
		const fillEl = statFillByName[statName];
		const valueEl = statValueByName[statName];
		const percentage = Math.min(value / maxStatValue, 1) * 100;

		if (fillEl) {
			fillEl.style.width = `${percentage}%`;
		}
		if (valueEl) {
			valueEl.textContent = value;
		}
	});
};

const fetchPokemon = async (id) => {
	setLoadingState(true);

	try {
		const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);

		if (!response.ok) {
			throw new Error("No se pudo cargar el Pokemon.");
		}

		const data = await response.json();
		updateUI(data);
	} catch (error) {
		nameEl.textContent = "Error";
		typeEl.textContent = "intenta de nuevo";
		imageEl.alt = "Imagen no disponible";
		imageEl.src = "";
		statOrder.forEach((statName) => {
			const fillEl = statFillByName[statName];
			const valueEl = statValueByName[statName];
			if (fillEl) {
				fillEl.style.width = "0";
			}
			if (valueEl) {
				valueEl.textContent = 0;
			}
		});
		console.error(error);
	} finally {
		setLoadingState(false);
	}
};

prevButton.addEventListener("click", () => {
	if (currentId > minId) {
		currentId -= 1;
		fetchPokemon(currentId);
	}
});

nextButton.addEventListener("click", () => {
	if (currentId < maxId) {
		currentId += 1;
		fetchPokemon(currentId);
	}
});

randomButton.addEventListener("click", () => {
	const randomId = Math.floor(Math.random() * (maxId - minId + 1)) + minId;
	currentId = randomId;
	fetchPokemon(currentId);
});

fetchPokemon(currentId);
