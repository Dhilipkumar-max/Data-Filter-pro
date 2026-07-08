# Data-Filter-pro
# Student Record Management System

A modern, full-stack web application for managing student academic records with advanced filtering, data import/export, audit logging, and real-time analytics.

## 🎯 Overview

This application provides a comprehensive solution for educational institutions to manage and track student information, academic performance, and enrollment status. Built with cutting-edge technologies, it offers an intuitive interface with powerful data management capabilities.

## 🎬 Demo

Watch the application in action:

[![Demo Video](https://img.shields.io/badge/Watch-Demo-red?style=for-the-badge&logo=googledrive)](https://drive.google.com/file/d/1LUMMy2t9j-CgmdFzpt5DENjhPObItCN_/view?usp=sharing)

---

## ✨ Key Features

### 📊 Dashboard & Analytics
- Real-time visualization of student statistics
- GPA distribution charts and trends
- Placement and arrears tracking
- Department-wise analytics
- Interactive dashboard with customizable widgets

### 👥 Student Management
- Complete student profile management
- Store and organize student information including:
  - Personal details (name, DOB, contact)
  - Academic performance (GPA, percentages)
  - Family information
  - Placement status
  - Academic history and remarks
- Bulk operations support

### 📁 Data Import/Export
- Import student data from Excel files (`.xlsx`, `.csv`)
- Export records to Excel with customizable columns
- Track import history with detailed logs
- Rollback capabilities for imports
- Error reporting and validation

### 🔍 Advanced Filtering
- Create complex filter combinations
- Save frequently used filters
- Pin important filter presets
- Filter by multiple criteria:
  - Academic performance (GPA, percentages)
  - Placement status
  - Arrears history
  - Department
  - Custom date ranges

### 📝 Audit Logging
- Track all data modifications
- Detailed action history
- Entity change tracking
- Timestamp and change records
- Comprehensive audit trail for compliance

### ⚙️ Settings
- Configurable application settings
- User preferences management
- System configuration options

### 🎨 User Experience
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Dark/Light Theme**: Switch between themes based on preference
- **Real-time Updates**: Live data synchronization
- **Smooth Animations**: Framer Motion powered transitions
- **Accessibility**: Built with accessibility standards in mind

## 🛠️ Tech Stack

### Frontend
- **Framework**: [Next.js 16.1](https://nextjs.org/) - React framework with App Router
- **Language**: [TypeScript 5](https://www.typescriptlang.org/) - Type-safe JavaScript
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/) - Utility-first CSS framework
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/) - High-quality React components
- **State Management**: [Zustand](https://github.com/pmndrs/zustand) - Lightweight state manager
- **Data Fetching**: [TanStack React Query 5](https://tanstack.com/query/latest) - Server state management
- **Forms**: [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) - Form validation
- **Tables**: [TanStack React Table 8](https://tanstack.com/table/latest) - Headless table library
- **Virtualization**: [TanStack React Virtual](https://tanstack.com/virtual/latest) - Efficient rendering
- **Animations**: [Framer Motion](https://www.framer.com/motion/) - Animation library
- **Icons**: [Lucide React](https://lucide.dev/) - Beautiful icon library
- **Charts**: [Recharts](https://recharts.org/) - Composable charting library
- **Notifications**: [Sonner](https://sonner.emilkowal.ski/) - Toast notifications
- **Drag & Drop**: [@dnd-kit](https://docs.dndkit.com/) - Headless drag & drop toolkit
- **Theme**: [next-themes](https://github.com/pacocoursey/next-themes) - Theme management

### Backend
- **Runtime**: Node.js with [Bun](https://bun.sh/) support
- **API**: Next.js App Router API Routes
- **Database**: [SQLite](https://www.sqlite.org/) - Lightweight database
- **ORM**: [Prisma 6.11](https://www.prisma.io/) - Next-generation ORM

### Data Processing
- **Excel Handling**: [ExcelJS](https://github.com/exceljs/exceljs) & [SheetJS/XLSX](https://sheetjs.com/) - Excel file processing
- **CSV Parsing**: [PapaParse](https://www.papaparse.com/) - CSV parser
- **Image Processing**: [Sharp](https://sharp.pixelplumbing.com/) - High-performance image library

### Development Tools
- **Linting**: [ESLint 9](https://eslint.org/) with Next.js config
- **Build Tool**: [Next.js Build](https://nextjs.org/docs/app/building-your-application/deploying) - Standalone output

## 📋 Database Schema

### Models

#### StudentRecord
Comprehensive student profile with academic and personal information
- Registration number, name, department
- Academic metrics (GPA for semesters, board percentages)
- Contact information (college/personal email, phone)
- Placement and arrears tracking
- Additional metadata support

#### ImportHistory
Tracks all import operations with detailed statistics
- File information (name, size)
- Record counts (inserted, updated, skipped, failed)
- Error reports
- Timestamp tracking

#### AuditLog
Maintains action history for compliance
- Action type, entity, entity ID
- Detailed change tracking
- Timestamp records

#### SavedFilter
User-created filter presets
- Filter criteria storage
- Pin/favorite functionality
- Timestamps

#### AppSetting
Key-value configuration store
- Application settings
- User preferences

## 🚀 Getting Started

### Prerequisites
- Node.js 18.17+ or Bun
- SQLite (included with the project)
- npm or bun package manager

### Installation

1. **Clone the repository** (if applicable)
   ```bash
   git clone <repository-url>
   cd <project-directory>
   ```

2. **Install dependencies**
   ```bash
   # Using npm
   npm install
   
   # Or using bun
   bun install
   ```

3. **Setup environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   DATABASE_URL="file:./db/dev.db"
   ```

4. **Initialize database**
   ```bash
   npm run db:push
   ```

5. **Generate Prisma Client**
   ```bash
   npm run db:generate
   ```

### Running the Application

#### Development Mode
```bash
npm run dev
```
The application will be available at `http://localhost:3000`

#### Production Build
```bash
npm run build
npm start
```

### Database Commands

```bash
# Push schema changes to database
npm run db:push

# Create new migration
npm run db:migrate

# Reset database (caution: deletes all data)
npm run db:reset

# Generate Prisma Client
npm run db:generate
```

## 📁 Project Structure

```
.
├── src/
│   ├── app/
│   │   ├── api/                    # API routes
│   │   │   ├── students/           # Student CRUD operations
│   │   │   ├── audit-log/          # Audit log endpoints
│   │   │   ├── dashboard/          # Dashboard analytics
│   │   │   ├── export/             # Data export functionality
│   │   │   ├── import-history/     # Import tracking
│   │   │   ├── saved-filters/      # Filter management
│   │   │   ├── settings/           # Settings management
│   │   │   └── upload/             # File upload handling
│   │   ├── layout.tsx              # Root layout
│   │   ├── page.tsx                # Main application page
│   │   └── globals.css             # Global styles
│   ├── components/
│   │   └── ui/                     # shadcn/ui components
│   ├── hooks/                      # Custom React hooks
│   ├── lib/
│   │   ├── db.ts                   # Database utilities
│   │   ├── utils.ts                # Helper functions
│   │   └── validation.ts           # Input validation schemas
│   ├── stores/
│   │   └── app-store.ts            # Zustand app state
│   └── types/
│       └── index.ts                # TypeScript type definitions
├── prisma/
│   └── schema.prisma               # Database schema
├── public/                         # Static assets
├── scripts/
│   └── create-sample-data.ts       # Sample data generation
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
└── eslint.config.mjs
```

## 🔌 API Endpoints

### Student Management
- `GET /api/students` - List all students with filtering
- `POST /api/students` - Create new student
- `GET /api/students/[id]` - Get student details
- `PUT /api/students/[id]` - Update student
- `DELETE /api/students/[id]` - Delete student
- `POST /api/students/bulk-update` - Bulk update students

### Dashboard
- `GET /api/dashboard` - Get analytics and statistics

### Audit Log
- `GET /api/audit-log` - Retrieve audit logs
- `POST /api/audit-log` - Create audit entry

### Filters
- `GET /api/saved-filters` - List saved filters
- `POST /api/saved-filters` - Create filter
- `GET /api/saved-filters/[id]` - Get filter details
- `PUT /api/saved-filters/[id]` - Update filter
- `DELETE /api/saved-filters/[id]` - Delete filter

### Data Management
- `POST /api/upload` - Upload file (Excel/CSV)
- `GET /api/export` - Export data to Excel
- `GET /api/import-history` - Get import records
- `POST /api/import-history/rollback/[id]` - Rollback import

### Settings
- `GET /api/settings` - Get application settings
- `POST /api/settings` - Update settings

## 🎨 UI Components

The application uses shadcn/ui components built on Radix UI primitives:

- **Inputs**: Input, Textarea, Select, Checkbox, Radio Group, Toggle
- **Forms**: Form, Input OTP, Calendar
- **Dialogs**: Dialog, Alert Dialog, Drawer, Sheet
- **Navigation**: Navigation Menu, Menubar, Tabs, Pagination, Breadcrumb
- **Data Display**: Table, Accordion, Carousel, Progress, Badge
- **Feedback**: Toast, Alert, Hover Card
- **Utility**: Tooltip, Popover, Context Menu, Command
- **Layout**: Sidebar, Resizable, Scroll Area, Separator

## 🔄 Data Flow

```
User Interface (React Components)
    ↓
State Management (Zustand Store)
    ↓
React Query (Server State)
    ↓
Next.js API Routes
    ↓
Prisma ORM
    ↓
SQLite Database
```

## 📊 Key Features in Detail

### Import/Export System
- Supports Excel (.xlsx) and CSV (.csv) formats
- Batch import with progress tracking
- Detailed error reporting
- Import history tracking with rollback capability
- Column mapping support

### Filtering System
- Complex filter combinations
- Comparison operators: equals, not equals, contains, starts with, greater than, less than
- Support for date ranges
- Filter presets with save/pin functionality
- Quick filters for common searches

### Audit Trail
- Complete action history
- Entity-specific tracking
- Before/after change logging
- User action tracking
- Timestamps for all operations

### Dashboard Analytics
- Student count statistics
- GPA distribution
- Placement rate tracking
- Arrears analysis
- Department-wise breakdown
- Visual charts and graphs

## 🎯 Usage Examples

### Creating a Student Record
```typescript
// Via API
POST /api/students
{
  "regNo": "REG001",
  "name": "John Doe",
  "department": "Computer Science",
  "collegeMail": "john@college.edu",
  "sem1Gpa": 3.8
}
```

### Filtering Students
```typescript
// Complex filter query
GET /api/students?filters=[
  {field: "department", operator: "eq", value: "CS"},
  {field: "sem1Gpa", operator: "gt", value: 3.5}
]
```

### Bulk Import
```bash
# Upload Excel file with student records
POST /api/upload
Content-Type: multipart/form-data
```

## 🔐 Best Practices

1. **Validation**: All inputs validated with Zod schemas
2. **Error Handling**: Comprehensive error messages and logging
3. **Performance**: React Query for caching, virtual scrolling for large lists
4. **Accessibility**: ARIA labels, keyboard navigation support
5. **Type Safety**: Full TypeScript coverage
6. **Security**: Input sanitization, CORS configuration

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🚢 Deployment

### Standalone Build
The project is configured with Next.js standalone output for easy deployment:

```bash
npm run build
npm start
```

### Docker Ready
The standalone output makes it container-friendly. Example:
```dockerfile
FROM node:18-alpine
COPY .next/standalone ./
COPY public ./public
CMD ["node", "server.js"]
```

### Environment Variables for Production
```env
DATABASE_URL="file:/data/prod.db"  # Production database path
NODE_ENV="production"
```

## 🐛 Troubleshooting

### Database Issues
- Ensure `DATABASE_URL` environment variable is set correctly
- Run `npm run db:push` to sync schema
- Check database file permissions

### Build Errors
- Clear `.next` directory: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Run `npm run db:generate` for Prisma client

### Performance Issues
- Check React Query cache settings
- Review large dataset handling in tables
- Use virtual scrolling for large lists

## 📝 Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Create production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint checks |
| `npm run db:push` | Sync schema to database |
| `npm run db:migrate` | Create new migration |
| `npm run db:reset` | Reset database (destructive) |
| `npm run db:generate` | Generate Prisma client |

## 🤝 Contributing

Guidelines for contributing to this project:

1. Create feature branches from `main`
2. Follow TypeScript best practices
3. Write meaningful commit messages
4. Ensure all tests pass before submitting PR
5. Update documentation as needed

## 📄 License

[Specify your license here - MIT, Apache 2.0, etc.]

## 📞 Support

For issues, feature requests, or questions:
- Create an issue in the repository
- Check existing documentation
- Review error logs in `dev.log` or `server.log`

## 🗺️ Roadmap

- [ ] User authentication system
- [ ] Role-based access control (RBAC)
- [ ] Advanced reporting and custom reports
- [ ] Email notifications
- [ ] Real-time data synchronization
- [ ] Mobile app (React Native)
- [ ] API documentation (Swagger/OpenAPI)
- [ ] Performance optimizations
- [ ] Data backup and recovery
- [ ] Internationalization (i18n)

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [React Hook Form](https://react-hook-form.com/)
- [TypeScript](https://www.typescriptlang.org/docs/)

---

**Last Updated**: 2026-07-08  
**Project Version**: 0.2.0
