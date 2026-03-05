import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CrmPageComponent } from './crm-page.component';
import { CrmService } from '../../services/crm.service';
import { NotificationService } from '../../services/notification.service';
import { of, throwError } from 'rxjs';
import { Contact, Lead, PageResponse } from '../../models/crm.model';

describe('CrmPageComponent', () => {
  let component: CrmPageComponent;
  let fixture: ComponentFixture<CrmPageComponent>;
  let crmService: jasmine.SpyObj<CrmService>;
  let notificationService: jasmine.SpyObj<NotificationService>;

  const emptyContactsPage: PageResponse<Contact> = {
    content: [],
    totalElements: 0,
    totalPages: 0,
    number: 0,
    size: 20
  };
  const emptyLeadsPage: PageResponse<Lead> = {
    content: [],
    totalElements: 0,
    totalPages: 0,
    number: 0,
    size: 20
  };

  beforeEach(async () => {
    crmService = jasmine.createSpyObj('CrmService', ['listContacts', 'listLeads']);
    crmService.listContacts.and.returnValue(of(emptyContactsPage));
    crmService.listLeads.and.returnValue(of(emptyLeadsPage));
    notificationService = jasmine.createSpyObj('NotificationService', ['error', 'success']);

    await TestBed.configureTestingModule({
      imports: [CrmPageComponent, HttpClientTestingModule],
      providers: [
        { provide: CrmService, useValue: crmService },
        { provide: NotificationService, useValue: notificationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CrmPageComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Given component initialized', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('When ngOnInit runs Then listContacts and listLeads are called', () => {
      expect(crmService.listContacts).toHaveBeenCalledWith({ page: 0, size: 20 });
      expect(crmService.listLeads).toHaveBeenCalledWith(0, 20);
    });

    it('When setTab(leads) Then activeTab is leads', () => {
      component.setTab('leads');
      expect(component.activeTab).toBe('leads');
    });

    it('When setTab(contacts) Then activeTab is contacts', () => {
      component.setTab('leads');
      component.setTab('contacts');
      expect(component.activeTab).toBe('contacts');
    });
  });

  describe('Given contacts page returned with content', () => {
    const contactPage: PageResponse<Contact> = {
      content: [
        { id: 1, userId: 1, displayName: 'Juan', email: 'juan@test.com' },
        { id: 2, userId: 1, email: 'maria@test.com' }
      ],
      totalElements: 2,
      totalPages: 1,
      number: 0,
      size: 20
    };

    beforeEach(() => {
      crmService.listContacts.and.returnValue(of(contactPage));
      fixture.detectChanges();
    });

    it('Then contacts getter returns page content', () => {
      expect(component.contacts.length).toBe(2);
      expect(component.contacts[0].displayName).toBe('Juan');
    });

    it('When displayContactName with displayName Then returns displayName', () => {
      expect(component.displayContactName(component.contacts[0])).toBe('Juan');
    });

    it('When displayContactName without displayName but with email Then returns email', () => {
      expect(component.displayContactName(component.contacts[1])).toBe('maria@test.com');
    });

    it('When displayContactName with only id Then returns Contacto #id', () => {
      expect(component.displayContactName({ id: 99, userId: 1 } as Contact)).toBe('Contacto #99');
    });
  });

  describe('Given listContacts fails', () => {
    beforeEach(() => {
      crmService.listContacts.and.returnValue(throwError(() => new Error('Network error')));
      fixture.detectChanges();
    });

    it('Then errorContacts is set and notification.error is called', () => {
      expect(component.errorContacts).toBeTruthy();
      expect(notificationService.error).toHaveBeenCalled();
    });
  });

  describe('Given goToContactsPage(1)', () => {
    beforeEach(() => {
      fixture.detectChanges();
      crmService.listContacts.calls.reset();
      component.goToContactsPage(1);
    });

    it('Then listContacts is called with page 1', () => {
      expect(crmService.listContacts).toHaveBeenCalledWith({ page: 1, size: 20 });
    });
  });
});
