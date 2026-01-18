# GitHub Integration Guide for BBA Services Platform

This guide explains how to integrate your BBA Services platform with GitHub for team collaboration, version control, and CI/CD workflows.

## Table of Contents

1. [Export to GitHub](#export-to-github)
2. [Clone and Setup](#clone-and-setup)
3. [Development Workflow](#development-workflow)
4. [Branch Strategy](#branch-strategy)
5. [Collaboration Best Practices](#collaboration-best-practices)
6. [CI/CD Integration](#cicd-integration)

---

## Export to GitHub

### From Manus Platform

The easiest way to export your project to GitHub:

1. **Open Management UI**
   - Click the menu icon (☰) in the top-right corner of the chat interface
   - Navigate to **Settings** → **GitHub**

2. **Configure Export**
   - Select your GitHub account or organization
   - Enter repository name (e.g., `bba-services-platform`)
   - Choose visibility: Public or Private (recommended: Private)

3. **Export**
   - Click **Export** button
   - Manus will create a new repository with all your code
   - You'll receive a link to the new GitHub repository

### Manual Export (Alternative)

If you prefer manual control:

```bash
# Initialize git repository
cd /path/to/taxpro-platform
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: BBA Services Platform"

# Add GitHub remote
git remote add origin https://github.com/your-org/bba-services-platform.git

# Push to GitHub
git branch -M main
git push -u origin main
```

---

## Clone and Setup

### For Your IT Team

Once the repository is on GitHub, your team can clone and set up locally:

```bash
# Clone the repository
git clone https://github.com/your-org/bba-services-platform.git
cd bba-services-platform

# Install dependencies
pnpm install

# Copy environment template
cp .env.example .env

# Edit .env with your credentials
nano .env

# Push database schema
pnpm db:push

# Seed database with sample data (optional)
pnpm exec tsx scripts/seed-database.ts

# Start development server
pnpm dev
```

The application will be available at `http://localhost:3000`

---

## Development Workflow

### Daily Development

```bash
# Pull latest changes
git pull origin main

# Create feature branch
git checkout -b feature/add-client-portal

# Make changes, test locally
pnpm dev

# Commit changes
git add .
git commit -m "feat: add client portal with document upload"

# Push to GitHub
git push origin feature/add-client-portal

# Create Pull Request on GitHub
# Request code review from team members
```

### Database Changes

When modifying the database schema:

```bash
# 1. Edit drizzle/schema.ts
nano drizzle/schema.ts

# 2. Generate migration
pnpm db:generate

# 3. Review generated migration in drizzle/migrations/

# 4. Apply migration
pnpm db:push

# 5. Commit both schema and migration files
git add drizzle/
git commit -m "feat: add client portal tables"
```

---

## Branch Strategy

### Recommended Git Flow

```
main (production)
  ├── develop (staging)
  │   ├── feature/bookkeeping-improvements
  │   ├── feature/client-portal
  │   └── bugfix/kpi-calculation
  └── hotfix/security-patch
```

### Branch Naming Conventions

- **Features**: `feature/descriptive-name`
  - Example: `feature/plaid-integration`
  
- **Bug Fixes**: `bugfix/issue-description`
  - Example: `bugfix/dashboard-loading-error`
  
- **Hotfixes**: `hotfix/critical-issue`
  - Example: `hotfix/security-vulnerability`
  
- **Improvements**: `improve/area-of-improvement`
  - Example: `improve/query-performance`

### Commit Message Format

Follow conventional commits:

```
type(scope): subject

body (optional)

footer (optional)
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```bash
git commit -m "feat(bookkeeping): add AI transaction categorization"
git commit -m "fix(dashboard): resolve KPI calculation error"
git commit -m "docs(deployment): update environment variable guide"
```

---

## Collaboration Best Practices

### Code Review Process

1. **Create Pull Request**
   - Write clear description of changes
   - Link related issues
   - Add screenshots for UI changes
   - Request reviewers

2. **Review Checklist**
   - [ ] Code follows project style guidelines
   - [ ] All tests pass
   - [ ] No console errors or warnings
   - [ ] Database migrations are included (if applicable)
   - [ ] Documentation is updated
   - [ ] No sensitive data in commits

3. **Merge Requirements**
   - At least 1 approval from team member
   - All CI checks passing
   - No merge conflicts

### Protecting Sensitive Data

**Never commit:**
- `.env` files with real credentials
- Database dumps with client data
- API keys or secrets
- Personal information

**Use `.gitignore`:**
```gitignore
# Already included in project
.env
.env.local
.env.production
node_modules/
dist/
.DS_Store
*.log
```

### Team Communication

**When to notify team:**
- Breaking changes to API
- Database schema changes
- New environment variables required
- Major dependency updates
- Security vulnerabilities discovered

---

## CI/CD Integration

### GitHub Actions Workflow

Create `.github/workflows/ci.yml`:

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '22'
        
    - name: Install pnpm
      run: npm install -g pnpm
      
    - name: Install dependencies
      run: pnpm install
      
    - name: Run tests
      run: pnpm test
      
    - name: Build
      run: pnpm build
      
    - name: Type check
      run: pnpm typecheck

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to production
      run: |
        echo "Deploy to your hosting provider"
        # Add deployment commands here
```

### Environment Secrets in GitHub

Store sensitive values in GitHub Secrets:

1. Go to repository **Settings** → **Secrets and variables** → **Actions**
2. Click **New repository secret**
3. Add secrets:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `BUILT_IN_FORGE_API_KEY`
   - etc.

Access in workflows:
```yaml
env:
  DATABASE_URL: ${{ secrets.DATABASE_URL }}
  JWT_SECRET: ${{ secrets.JWT_SECRET }}
```

---

## Connecting to Intelligence Layer

### What is the Intelligence Layer?

The intelligence layer refers to the AI-powered components of the platform:

1. **KPI Calculation Engine** (`server/bookkeeping.ts`)
   - Calculates 7 financial KPIs
   - Generates insights and recommendations
   - Monitors financial health

2. **Transaction Categorization** (Future)
   - AI learns from corrections
   - Improves accuracy over time
   - Stored in `aiLearningData` table

3. **Cash Flow Forecasting** (`server/bookkeeping.ts`)
   - Predicts future cash position
   - Calculates runway and burn rate
   - Provides early warnings

### Enhancing the Intelligence Layer

**Add Custom KPIs:**

```typescript
// In server/bookkeeping.ts
export async function calculateCustomKPI(clientId: number) {
  // Your custom calculation logic
  const transactions = await getClientTransactions(clientId);
  
  // Calculate metric
  const customMetric = transactions.reduce((sum, t) => {
    // Your logic here
    return sum + t.amount;
  }, 0);
  
  return customMetric;
}
```

**Integrate External AI Services:**

```typescript
// In server/routers.ts
aiCategorize: protectedProcedure
  .input(z.object({ transactionId: z.number() }))
  .mutation(async ({ input }) => {
    const transaction = await getTransactionById(input.transactionId);
    
    // Call your AI service
    const category = await callExternalAI(transaction.description);
    
    // Update transaction
    await updateTransactionCategory(input.transactionId, category);
    
    return { success: true, category };
  }),
```

### Monitoring Intelligence Layer

**Track AI Performance:**

```typescript
// Add to aiLearningData table
await db.insert(aiLearningData).values({
  clientId,
  transactionId,
  originalCategory: 'unknown',
  correctedCategory: 'office_supplies',
  learningType: 'category',
  confidence: 85,
  userFeedback: 'correct',
});
```

**Analyze Accuracy:**

```sql
-- Query AI learning data
SELECT 
  learningType,
  AVG(confidence) as avg_confidence,
  COUNT(*) as total_corrections
FROM aiLearningData
WHERE userFeedback = 'correct'
GROUP BY learningType;
```

---

## Troubleshooting

### Common Issues

**1. Merge Conflicts**
```bash
# Pull latest changes
git pull origin main

# Resolve conflicts in your editor
# Look for <<<<<<, =======, >>>>>> markers

# Mark as resolved
git add .
git commit -m "resolve: merge conflicts from main"
```

**2. Accidental Commit of Secrets**
```bash
# Remove from history (DANGEROUS - coordinate with team)
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env" \
  --prune-empty --tag-name-filter cat -- --all

# Force push (requires team coordination)
git push origin --force --all
```

**3. Database Out of Sync**
```bash
# Reset local database
pnpm db:push --force

# Re-seed if needed
pnpm exec tsx scripts/seed-database.ts
```

---

## Support

For questions or issues with GitHub integration:

- **Email**: dev@bbaservices.com
- **Slack**: #dev-team channel
- **Documentation**: https://docs.bbaservices.com/github

---

## Next Steps

After setting up GitHub integration:

1. ✅ Set up branch protection rules on `main`
2. ✅ Configure GitHub Actions for CI/CD
3. ✅ Add team members as collaborators
4. ✅ Create issue templates for bugs and features
5. ✅ Set up project board for task tracking
6. ✅ Configure automated deployments
7. ✅ Document your team's specific workflow

Happy collaborating! 🚀
