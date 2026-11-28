import {createRequire} from 'node:module';
import {copyFile,mkdir} from 'node:fs/promises';
import {dirname,join} from 'node:path';

const require = createRequire(import.meta.url);
const reader = dirname(require.resolve('tesseract.js/package.json'));
const core = dirname(require.resolve('tesseract.js-core/package.json', {paths:[reader]}));
const language = dirname(require.resolve('@tesseract.js-data/eng'));
const target = 'dist/ocr';
await mkdir(target,{recursive:true});
await Promise.all([
  [join(reader,'dist/worker.min.js'),'worker.min.js'],
  [join(core,'tesseract-core-lstm.wasm.js'),'tesseract-core-lstm.wasm.js'],
  [join(language,'4.0.0_best_int/eng.traineddata.gz'),'eng.traineddata.gz'],
].map(([source,name])=>copyFile(source,join(target,name))));
