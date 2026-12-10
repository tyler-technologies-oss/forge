import { Directive, ElementRef, Input, Renderer2, inject } from '@angular/core';

/**
 * Applies the `invalid` state from an Angular Signal Forms field only after the field has been touched.
 *
 * Signal Forms writes the field's `invalid` state to every matching directive input on the host, which would
 * otherwise show errors on the proxy component before the user has interacted with it. Signal Forms also writes
 * `invalid` and `touched` to this directive, which runs after the proxy component and overrides its value.
 */
@Directive({
  selector: 'forge-select[formField],forge-chip[formField]'
})
export class SignalFormsErrorStateDirective {
  private readonly _elementRef = inject<ElementRef<HTMLElement & { invalid: boolean }>>(ElementRef);
  private readonly _renderer = inject(Renderer2);
  private _invalid = false;
  private _touched = false;

  @Input()
  public set invalid(value: boolean) {
    this._invalid = value;
    this._sync();
  }

  @Input()
  public set touched(value: boolean) {
    this._touched = value;
    this._sync();
  }

  private _sync(): void {
    this._renderer.setProperty(this._elementRef.nativeElement, 'invalid', this._invalid && this._touched);
  }
}
