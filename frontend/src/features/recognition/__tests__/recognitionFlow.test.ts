import { describe, expect, it } from '@jest/globals';
import { initialFlow, recognitionReducer } from '../recognitionFlow';

const image = { uri: 'file:///roca.jpg', width: 3000 };

describe('recognitionReducer', () => {
  it('recorre foto lista, análisis y fin', () => {
    const ready = recognitionReducer(initialFlow, { type: 'picked', image });
    expect(ready).toEqual({ step: 'ready', image });
    const analyzing = recognitionReducer(ready, { type: 'started' });
    expect(analyzing).toEqual({ step: 'analyzing', image });
    expect(recognitionReducer(analyzing, { type: 'finished' })).toEqual({ step: 'empty' });
  });

  it('al cancelar conserva la foto para reintentar', () => {
    const analyzing = recognitionReducer({ step: 'ready', image }, { type: 'started' });
    expect(recognitionReducer(analyzing, { type: 'cancelled' })).toEqual({ step: 'ready', image });
  });

  it('un fallo guarda el error y permite reintentar con la misma foto', () => {
    const failed = recognitionReducer(
      { step: 'analyzing', image },
      { type: 'failed', error: 'boom' },
    );
    expect(failed).toEqual({ step: 'failed', image, error: 'boom' });
    expect(recognitionReducer(failed, { type: 'started' })).toEqual({ step: 'analyzing', image });
  });

  it('ignora iniciar un análisis sin foto', () => {
    expect(recognitionReducer(initialFlow, { type: 'started' })).toBe(initialFlow);
  });
});
