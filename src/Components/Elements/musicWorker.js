import { renderMusic } from './music';

self.onmessage = ({ data: name }) => {
  const samples = renderMusic(name);
  self.postMessage(samples, [samples.buffer]);
};
