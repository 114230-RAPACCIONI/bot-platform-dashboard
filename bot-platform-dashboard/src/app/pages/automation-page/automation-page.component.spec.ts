import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AutomationPageComponent } from './automation-page.component';
import { AutomationService } from '../../services/automation.service';
import { NotificationService } from '../../services/notification.service';
import { of, throwError } from 'rxjs';
import { AutomationRule } from '../../models/automation.model';

describe('AutomationPageComponent', () => {
  let component: AutomationPageComponent;
  let fixture: ComponentFixture<AutomationPageComponent>;
  let automationService: jasmine.SpyObj<AutomationService>;
  let notificationService: jasmine.SpyObj<NotificationService>;

  beforeEach(async () => {
    automationService = jasmine.createSpyObj('AutomationService', ['listRules', 'createRule', 'deleteRule']);
    automationService.listRules.and.returnValue(of([]));
    notificationService = jasmine.createSpyObj('NotificationService', ['error', 'success']);

    await TestBed.configureTestingModule({
      imports: [AutomationPageComponent, HttpClientTestingModule],
      providers: [
        { provide: AutomationService, useValue: automationService },
        { provide: NotificationService, useValue: notificationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AutomationPageComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Given component initialized', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('When ngOnInit runs Then listRules is called', () => {
      expect(automationService.listRules).toHaveBeenCalled();
    });

    it('When openCreateModal Then showCreateModal is true and form is reset', () => {
      component.openCreateModal();
      expect(component.showCreateModal).toBe(true);
      expect(component.createForm.get('name')?.value).toBe('');
      expect(component.createForm.get('triggerEventType')?.value).toBe('message.responded');
    });

    it('When closeCreateModal and not creating Then showCreateModal is false', () => {
      component.showCreateModal = true;
      component.isCreating = false;
      component.closeCreateModal();
      expect(component.showCreateModal).toBe(false);
    });

    it('When getTriggerLabel with message.responded Then returns Mensaje respondido', () => {
      expect(component.getTriggerLabel('message.responded')).toBe('Mensaje respondido');
    });

    it('When getTriggerLabel with unknown type Then returns same string', () => {
      expect(component.getTriggerLabel('unknown.event')).toBe('unknown.event');
    });
  });

  describe('Given listRules returns rules', () => {
    const rules: AutomationRule[] = [
      {
        id: 1,
        name: 'Regla 1',
        userId: 1,
        triggerEventType: 'message.responded',
        actions: '[]',
        active: true
      }
    ];

    beforeEach(() => {
      automationService.listRules.and.returnValue(of(rules));
      fixture.detectChanges();
    });

    it('Then rules are assigned', () => {
      expect(component.rules.length).toBe(1);
      expect(component.rules[0].name).toBe('Regla 1');
    });
  });

  describe('Given openDeleteModal and confirmDelete', () => {
    const rule: AutomationRule = {
      id: 5,
      name: 'To delete',
      userId: 1,
      triggerEventType: 'message.responded',
      actions: '[]',
      active: true
    };

    beforeEach(() => {
      automationService.deleteRule.and.returnValue(of(void 0));
      fixture.detectChanges();
      component.deleteTarget = rule;
      component.confirmDelete();
    });

    it('Then deleteRule is called with rule id', () => {
      expect(automationService.deleteRule).toHaveBeenCalledWith(5);
    });
  });

  describe('Given listRules fails', () => {
    beforeEach(() => {
      automationService.listRules.and.returnValue(throwError(() => new Error('API error')));
      fixture.detectChanges();
    });

    it('Then errorMessage is set and notification.error is called', () => {
      expect(component.errorMessage).toBeTruthy();
      expect(notificationService.error).toHaveBeenCalled();
    });
  });

  describe('Given deleteConfirmMessage when deleteTarget is set', () => {
    it('Then returns confirmation message with rule name', () => {
      component.deleteTarget = {
        id: 1,
        name: 'Mi regla',
        userId: 1,
        triggerEventType: 'message.responded',
        actions: '[]',
        active: true
      } as AutomationRule;
      expect(component.deleteConfirmMessage).toContain('Mi regla');
    });

    it('When deleteTarget is null Then returns empty string', () => {
      component.deleteTarget = null;
      expect(component.deleteConfirmMessage).toBe('');
    });
  });
});
