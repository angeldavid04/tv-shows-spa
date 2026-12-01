export function debounce(callback, delay = 200) {
  let timeout;

  function debounced(...args) {
    clearTimeout(timeout);

    timeout = setTimeout(() => {
      callback.apply(this, args);
    }, delay);
  }

  debounced.cancel = () => {
    clearTimeout(timeout);
  };

  return debounced;
}
