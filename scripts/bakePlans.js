// One fetch per process: SvelteKit's client and server builds share this module.
let plans;

export function bakePlans(apiUrl) {
  const id = 'virtual:plans';
  return {
    name: 'bake-plans',
    resolveId: (source) => (source === id ? '\0' + id : null),
    async load(source) {
      if (source !== '\0' + id) return null;
      const response = await fetch(`${apiUrl}/plans`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Cannot fetchplans');
      plans ??= await response.text();
      return `export default ${plans};`;
    }
  };
}
