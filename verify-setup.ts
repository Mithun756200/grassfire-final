import * as fs from 'fs';
import * as path from 'path';

class SetupVerifier {
  private errors: string[] = [];
  private warnings: string[] = [];
  private success: string[] = [];

  verify(): void {
    console.log('🔍 Verifying AI Testing Engine Setup...\n');

    this.checkDirectories();
    this.checkFiles();
    this.checkDependencies();
    this.printResults();
  }

  private checkDirectories(): void {
    const requiredDirs = [
      'tests',
      'artifacts',
      'reports',
      'utils',
      'logs'
    ];

    requiredDirs.forEach(dir => {
      if (fs.existsSync(dir)) {
        this.success.push(`✓ Directory exists: /${dir}`);
      } else {
        this.errors.push(`✗ Missing directory: /${dir}`);
      }
    });

    // Check subdirectories
    const artifactSubdirs = ['screenshots', 'dom', 'failures'];
    artifactSubdirs.forEach(subdir => {
      const fullPath = path.join('artifacts', subdir);
      if (!fs.existsSync(fullPath)) {
        this.warnings.push(`⚠ Subdirectory will be created on first run: /artifacts/${subdir}`);
      }
    });
  }

  private checkFiles(): void {
    const requiredFiles = [
      'playwright.config.ts',
      'runner.ts',
      'artifactCollector.ts',
      'logger.ts',
      'types.ts',
      'package.json',
      'tsconfig.json',
      'utils/actionWrapper.ts',
      'utils/testFixture.ts',
      'tests/TEMPLATE.test.ts'
    ];

    requiredFiles.forEach(file => {
      if (fs.existsSync(file)) {
        this.success.push(`✓ File exists: ${file}`);
      } else {
        this.errors.push(`✗ Missing file: ${file}`);
      }
    });

    // Check example tests
    const exampleTests = [
      'tests/example-login.test.ts',
      'tests/example-form-validation.test.ts'
    ];

    exampleTests.forEach(file => {
      if (fs.existsSync(file)) {
        this.success.push(`✓ Example test exists: ${file}`);
      } else {
        this.warnings.push(`⚠ Example test missing: ${file}`);
      }
    });
  }

  private checkDependencies(): void {
    if (fs.existsSync('package.json')) {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf-8'));
      
      const requiredDeps = ['@playwright/test', '@types/node', 'typescript', 'ts-node'];
      const devDeps = packageJson.devDependencies || {};

      requiredDeps.forEach(dep => {
        if (devDeps[dep]) {
          this.success.push(`✓ Dependency installed: ${dep}`);
        } else {
          this.errors.push(`✗ Missing dependency: ${dep}`);
        }
      });
    }

    // Check node_modules
    if (fs.existsSync('node_modules')) {
      this.success.push('✓ node_modules directory exists');
    } else {
      this.warnings.push('⚠ node_modules not found. Run: npm install');
    }
  }

  private printResults(): void {
    console.log('\n=== Verification Results ===\n');

    if (this.success.length > 0) {
      console.log('✅ Success:\n');
      this.success.forEach(msg => console.log(`  ${msg}`));
      console.log('');
    }

    if (this.warnings.length > 0) {
      console.log('⚠️  Warnings:\n');
      this.warnings.forEach(msg => console.log(`  ${msg}`));
      console.log('');
    }

    if (this.errors.length > 0) {
      console.log('❌ Errors:\n');
      this.errors.forEach(msg => console.log(`  ${msg}`));
      console.log('');
      console.log('Please fix the errors above before proceeding.\n');
      process.exit(1);
    } else {
      console.log('🎉 Setup verification complete! All checks passed.\n');
      console.log('Next steps:');
      console.log('  1. Run: npm install');
      console.log('  2. Run: npm run install:browsers');
      console.log('  3. Run: npm test\n');
    }
  }
}

// Run verification
const verifier = new SetupVerifier();
verifier.verify();
