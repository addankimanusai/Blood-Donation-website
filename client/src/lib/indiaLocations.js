let locationsPromise;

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
  return [...new Set(cities.filter((city) => city.stateCode === stateCode).map((city) => city.name))]
    .sort((first, second) => first.localeCompare(second));
}
