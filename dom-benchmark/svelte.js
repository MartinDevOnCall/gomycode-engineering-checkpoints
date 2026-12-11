import List from './List.svelte';
export function mount() {
  const list = new List({target:document.querySelector('#mount')});
  return next => list.$set({tasks:next});
}
