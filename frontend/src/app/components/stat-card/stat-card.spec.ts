import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatCard } from './stat-card';

describe('StatCard', () => {
  let fixture: ComponentFixture<StatCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [StatCard] }).compileComponents();
    fixture = TestBed.createComponent(StatCard);
    fixture.componentRef.setInput('eyebrow', 'Available ports');
    fixture.componentRef.setInput('value', 42);
    fixture.componentRef.setInput('detail', 'Live backend total');
    fixture.detectChanges();
  });

  it('renders supplied live values accessibly', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent || '';
    expect(text).toContain('Available ports');
    expect(text).toContain('42');
    expect(text).toContain('Live backend total');
  });
});
