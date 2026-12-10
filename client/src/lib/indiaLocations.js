let locationsPromise;

const cityAliases = {
  'Greater Chennai Corporation': 'Chennai'
};

function displayCityName(name) {
  return cityAliases[name] || name
    .replace(/ Municipal Corporation$/i, '')
    .replace(/ Municipal Co-Operation$/i, '')
    .replace(/ Town Council$/i, '');
}

export function loadIndiaLocations() {
  if (!locationsPromise) {
    locationsPromise = Promise.all([
      fetch('/data/india-states.json').then((response) => response.ok ? response.json() : Promise.reject(new Error('State data could not be loaded.'))),
      fetch('/data/india-cities.json').then((response) => response.ok ? response.json() : Promise.reject(new Error('City data could not be loaded.')))
    ]).then(([states, cities]) => ({
      cities,
      states: states.sort((first, second) => first.name.localeCompare(second.name))
    }));
  }
  return locationsPromise;
}

export function citiesForState(cities, stateCode) {
  return [...new Set(cities.filter((city) => city.stateCode === stateCode).map((city) => displayCityName(city.name)))]
    .sort((first, second) => first.localeCompare(second));
}
