# Red Team Automation Platform

A comprehensive web-based platform for red team operations, including target management, vulnerability scanning, exploit execution, and reporting.

## Features

- **Target Management**: Add, edit, and manage targets for penetration testing
- **Vulnerability Scanning**: Automated scanning with Nmap integration
- **Exploit Management**: Create, store, and execute exploits
- **Reporting**: Generate detailed reports with severity levels
- **User Authentication**: Secure login system with role-based access
- **Real-time Dashboard**: Overview of all red team activities

## Tech Stack

### Backend
- Node.js with Express.js
- SQLite database
- JWT authentication
- Security middleware (Helmet, rate limiting)

### Frontend
- React 19
- React Router for navigation
- Axios for API communication
- Modern CSS with responsive design

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Red_Team_Automation
```

2. Install dependencies:
```bash
npm run install-all
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

## Usage

### Development Mode

1. Start the backend server:
```bash
npm run server
```

2. In a new terminal, start the frontend:
```bash
npm run client
```

3. Open your browser and navigate to `http://localhost:3000`

### Production Mode

1. Build the frontend:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

3. Open your browser and navigate to `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Targets
- `GET /api/targets` - Get all targets
- `POST /api/targets` - Create new target
- `GET /api/targets/:id` - Get specific target
- `PUT /api/targets/:id` - Update target
- `DELETE /api/targets/:id` - Delete target

### Scans
- `GET /api/scans` - Get all scans
- `POST /api/scans` - Start new scan
- `GET /api/scans/:id` - Get scan results

### Exploits
- `GET /api/exploits` - Get all exploits
- `POST /api/exploits` - Create new exploit
- `POST /api/exploits/:id/execute` - Execute exploit
- `GET /api/exploits/:id` - Get exploit details

### Reports
- `GET /api/reports` - Get all reports
- `POST /api/reports` - Create new report
- `GET /api/reports/:id` - Get specific report

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting to prevent abuse
- CORS protection
- Helmet.js for security headers
- Input validation and sanitization

## Database Schema

The platform uses SQLite with the following tables:
- `users` - User authentication and roles
- `targets` - Target systems for testing
- `scans` - Scan history and results
- `exploits` - Exploit payloads and execution history
- `reports` - Generated reports and findings
- `audit_logs` - Activity logging

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Disclaimer

This platform is designed for authorized security testing and educational purposes only. Users are responsible for ensuring they have proper authorization before testing any systems.
