import '$src/shared';
import '@tylertech/forge/linear-progress';
import { ILinearProgressComponent } from '@tylertech/forge/linear-progress';
import type { SelectInputComponent } from '@tylertech/forge/input/select-input';

const linearProgress = document.getElementById('linear-progress') as ILinearProgressComponent;

const modeSelect = document.getElementById('opt-mode') as SelectInputComponent;
modeSelect.addEventListener('change', () => {
  const value = modeSelect.value;
  if (value === 'determinate' || value === 'indeterminate') {
    linearProgress.determinate = value === 'determinate';
    linearProgress.progress = value === 'indeterminate' ? 0 : 0.25;
    linearProgress.buffer = 1;
  } else {
    linearProgress.determinate = true;
    linearProgress.progress = 0.5;
    linearProgress.buffer = 0.75;
  }
});

const themeSelect = document.getElementById('opt-theme') as SelectInputComponent;
themeSelect.addEventListener('change', () => {
  const detail = themeSelect.value;
  linearProgress.theme = detail as typeof linearProgress.theme;
});
