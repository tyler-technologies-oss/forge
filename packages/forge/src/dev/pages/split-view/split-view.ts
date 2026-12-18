import '$src/shared';
import '@tylertech/forge/split-view';
import './split-view.scss';
import { ISplitViewComponent } from '@tylertech/forge/split-view';
import type { SelectInputComponent } from '@tylertech/forge/input/select-input';

const splitView = document.getElementById('demo-split-view') as ISplitViewComponent;

const orientationSelect = document.getElementById('opt-orientation') as SelectInputComponent;
orientationSelect.addEventListener('change', () => {
  splitView.orientation = orientationSelect.value as typeof splitView.orientation;
});
