import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ISelectComponent } from '@tylertech/forge/select';
import { ForgeSelectModule } from '@tylertech/forge-angular/select';

@Component({
  selector: 'lib-test-signal-forms-error-state-host',
  template: '<forge-select #select formField [invalid]="invalid()" [touched]="touched()"></forge-select>',
  imports: [ForgeSelectModule],
  standalone: true
})
class TestSignalFormsErrorStateHostComponent {
  public readonly invalid = signal(false);
  public readonly touched = signal(false);
  public readonly select = viewChild.required<ElementRef<ISelectComponent>>('select');
}

describe('SignalFormsErrorStateDirective', () => {
  const setup = (): { fixture: ComponentFixture<TestSignalFormsErrorStateHostComponent>; el: ISelectComponent } => {
    const fixture = TestBed.createComponent(TestSignalFormsErrorStateHostComponent);
    fixture.detectChanges();
    return { fixture, el: fixture.componentInstance.select().nativeElement };
  };

  it('should not set invalid when the field is invalid but untouched', () => {
    const { fixture, el } = setup();

    fixture.componentInstance.invalid.set(true);
    fixture.detectChanges();

    expect(el.invalid).toBe(false);
  });

  it('should set invalid when the field is invalid and touched', () => {
    const { fixture, el } = setup();

    fixture.componentInstance.invalid.set(true);
    fixture.detectChanges();
    fixture.componentInstance.touched.set(true);
    fixture.detectChanges();

    expect(el.invalid).toBe(true);
  });

  it('should clear invalid when a touched field becomes valid', () => {
    const { fixture, el } = setup();

    fixture.componentInstance.invalid.set(true);
    fixture.componentInstance.touched.set(true);
    fixture.detectChanges();
    fixture.componentInstance.invalid.set(false);
    fixture.detectChanges();

    expect(el.invalid).toBe(false);
  });
});
