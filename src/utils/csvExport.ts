import { stringify } from 'csv-stringify';
import { Readable } from 'stream';
import { IEmployee } from '../models/Employee';

export interface CSVExportOptions {
  fields?: string[];
  includeHeaders?: boolean;
}

const defaultFields = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'jobTitle',
  'departmentId',
  'salary',
  'status',
  'hireDate',
  'skills',
  'tags',
];

export const createEmployeeCSVStream = (
  employees: IEmployee[],
  options: CSVExportOptions = {}
): Readable => {
  const { fields = defaultFields, includeHeaders = true } = options;
  
  const csvData = employees.map((employee) => {
    const row: Record<string, any> = {};
    
    fields.forEach((field) => {
      switch (field) {
        case 'fullName':
          row[field] = `${employee.firstName} ${employee.lastName}`;
          break;
        case 'skills':
          row[field] = employee.skills.join('; ');
          break;
        case 'tags':
          row[field] = employee.tags.join('; ');
          break;
        case 'hireDate':
          row[field] = employee.hireDate.toISOString().split('T')[0];
          break;
        case 'dateOfBirth':
          row[field] = employee.dateOfBirth?.toISOString().split('T')[0] || '';
          break;
        case 'address':
          row[field] = [
            employee.address.line1,
            employee.address.line2,
            employee.address.city,
            employee.address.state,
            employee.address.postcode,
            employee.address.country,
          ].filter(Boolean).join(', ');
          break;
        case 'departmentId':
        case 'managerId':
          row[field] = employee[field]?.toString() || '';
          break;
        default:
          row[field] = employee[field as keyof IEmployee] || '';
      }
    });
    
    return row;
  });
  
  const stringifier = stringify({
    header: includeHeaders,
    columns: fields,
    cast: {
      date: (value: Date) => value.toISOString().split('T')[0],
    },
  });
  
  return Readable.from(csvData).pipe(stringifier);
};

export const getCSVFilename = (prefix = 'employees'): string => {
  const timestamp = new Date().toISOString().split('T')[0];
  return `${prefix}_${timestamp}.csv`;
};
