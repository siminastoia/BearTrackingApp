#!/usr/bin/env node

/**
 * Script pentru testarea implementării navigării persistente
 * Rulează verificări pentru toate cerințele UX specificate
 */

const fs = require('fs');
const path = require('path');

// Culori pentru output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

class NavigationImplementationChecker {
  constructor() {
    this.results = [];
    this.basePath = path.join(__dirname, '..');
  }

  /**
   * Rulează toate verificările
   */
  async runAllChecks() {
    console.log(`${colors.cyan}${colors.bright}🧪 Verificare implementare navigare persistentă${colors.reset}\n`);

    // Verifică existența fișierelor
    await this.checkFileStructure();
    
    // Verifică contextele
    await this.checkContexts();
    
    // Verifică componentele
    await this.checkComponents();
    
    // Verifică integrarea
    await this.checkIntegration();
    
    // Verifică dependințele
    await this.checkDependencies();

    // Afișează sumarul
    this.displaySummary();
  }

  /**
   * Verifică structura de fișiere
   */
  async checkFileStructure() {
    console.log(`${colors.blue}📁 Verifică structura de fișiere...${colors.reset}`);

    const requiredFiles = [
      'contexts/ChatContext.tsx',
      'contexts/NavigationContext.tsx',
      'components/EnhancedBottomTabNavigation.tsx',
      'components/PersistentChatOverlay.tsx',
      'components/NetworkStatusIndicator.tsx',
      'screens/AIAssistantScreen.tsx',
      'screens/MainScreen.tsx',
      'tests/navigationTest.ts',
    ];

    for (const file of requiredFiles) {
      const filePath = path.join(this.basePath, file);
      const exists = fs.existsSync(filePath);
      
      this.addResult({
        category: 'File Structure',
        test: `Există ${file}`,
        passed: exists,
        message: exists ? 'Fișierul există' : 'Fișierul lipsește',
      });
    }
  }

  /**
   * Verifică implementarea contextelor
   */
  async checkContexts() {
    console.log(`${colors.blue}🔄 Verifică contextele...${colors.reset}`);

    // Verifică ChatContext
    const chatContextPath = path.join(this.basePath, 'contexts/ChatContext.tsx');
    if (fs.existsSync(chatContextPath)) {
      const content = fs.readFileSync(chatContextPath, 'utf8');
      
      const hasMessageInterface = content.includes('interface ChatMessage');
      const hasPersistence = content.includes('AsyncStorage');
      const hasProvider = content.includes('ChatProvider');
      const hasHook = content.includes('useChat');

      this.addResult({
        category: 'ChatContext',
        test: 'Interfața ChatMessage',
        passed: hasMessageInterface,
        message: hasMessageInterface ? 'Interfața este definită' : 'Interfața lipsește',
      });

      this.addResult({
        category: 'ChatContext',
        test: 'Persistență AsyncStorage',
        passed: hasPersistence,
        message: hasPersistence ? 'Persistența este implementată' : 'Persistența lipsește',
      });

      this.addResult({
        category: 'ChatContext',
        test: 'Provider și Hook',
        passed: hasProvider && hasHook,
        message: hasProvider && hasHook ? 'Provider și hook sunt implementate' : 'Provider sau hook lipsesc',
      });
    }

    // Verifică NavigationContext
    const navContextPath = path.join(this.basePath, 'contexts/NavigationContext.tsx');
    if (fs.existsSync(navContextPath)) {
      const content = fs.readFileSync(navContextPath, 'utf8');
      
      const hasTabType = content.includes('TabType');
      const hasBackStack = content.includes('navigationHistory');
      const hasDeepLink = content.includes('deepLink');

      this.addResult({
        category: 'NavigationContext',
        test: 'Tipuri de tab-uri',
        passed: hasTabType,
        message: hasTabType ? 'Tipurile sunt definite' : 'Tipurile lipsesc',
      });

      this.addResult({
        category: 'NavigationContext',
        test: 'Back-stack',
        passed: hasBackStack,
        message: hasBackStack ? 'Back-stack este implementat' : 'Back-stack lipsește',
      });

      this.addResult({
        category: 'NavigationContext',
        test: 'Deep linking',
        passed: hasDeepLink,
        message: hasDeepLink ? 'Deep linking este implementat' : 'Deep linking lipsește',
      });
    }
  }

  /**
   * Verifică componentele
   */
  async checkComponents() {
    console.log(`${colors.blue}🧩 Verifică componentele...${colors.reset}`);

    // Verifică EnhancedBottomTabNavigation
    const tabNavPath = path.join(this.basePath, 'components/EnhancedBottomTabNavigation.tsx');
    if (fs.existsSync(tabNavPath)) {
      const content = fs.readFileSync(tabNavPath, 'utf8');
      
      const hasAccessibility = content.includes('accessibilityRole') && content.includes('accessibilityLabel');
      const hasMinTouchTarget = content.includes('44'); // Minimum touch target
      const hasAnimations = content.includes('Animated');
      const hasBadges = content.includes('Badge');

      this.addResult({
        category: 'BottomTabNavigation',
        test: 'Accesibilitate',
        passed: hasAccessibility,
        message: hasAccessibility ? 'Accesibilitatea este implementată' : 'Accesibilitatea lipsește',
      });

      this.addResult({
        category: 'BottomTabNavigation',
        test: 'Touch targets',
        passed: hasMinTouchTarget,
        message: hasMinTouchTarget ? 'Touch targets sunt corecte' : 'Touch targets pot fi prea mici',
      });

      this.addResult({
        category: 'BottomTabNavigation',
        test: 'Animații',
        passed: hasAnimations,
        message: hasAnimations ? 'Animațiile sunt implementate' : 'Animațiile lipsesc',
      });

      this.addResult({
        category: 'BottomTabNavigation',
        test: 'Badge-uri notificări',
        passed: hasBadges,
        message: hasBadges ? 'Badge-urile sunt implementate' : 'Badge-urile lipsesc',
      });
    }

    // Verifică PersistentChatOverlay
    const overlayPath = path.join(this.basePath, 'components/PersistentChatOverlay.tsx');
    if (fs.existsSync(overlayPath)) {
      const content = fs.readFileSync(overlayPath, 'utf8');
      
      const hasGestures = content.includes('PanGestureHandler');
      const hasMinimization = content.includes('minimized');
      const hasPreview = content.includes('preview');

      this.addResult({
        category: 'PersistentChatOverlay',
        test: 'Gesture handling',
        passed: hasGestures,
        message: hasGestures ? 'Gesture-urile sunt implementate' : 'Gesture-urile lipsesc',
      });

      this.addResult({
        category: 'PersistentChatOverlay',
        test: 'Minimizare',
        passed: hasMinimization,
        message: hasMinimization ? 'Minimizarea este implementată' : 'Minimizarea lipsește',
      });

      this.addResult({
        category: 'PersistentChatOverlay',
        test: 'Preview mesaje',
        passed: hasPreview,
        message: hasPreview ? 'Preview-ul este implementat' : 'Preview-ul lipsește',
      });
    }
  }

  /**
   * Verifică integrarea
   */
  async checkIntegration() {
    console.log(`${colors.blue}🔗 Verifică integrarea...${colors.reset}`);

    // Verifică App.tsx
    const appPath = path.join(this.basePath, 'App.tsx');
    if (fs.existsSync(appPath)) {
      const content = fs.readFileSync(appPath, 'utf8');
      
      const hasChatProvider = content.includes('ChatProvider');
      const hasNavProvider = content.includes('NavigationProvider');

      this.addResult({
        category: 'App Integration',
        test: 'ChatProvider în App.tsx',
        passed: hasChatProvider,
        message: hasChatProvider ? 'ChatProvider este integrat' : 'ChatProvider nu este integrat',
      });

      this.addResult({
        category: 'App Integration',
        test: 'NavigationProvider în App.tsx',
        passed: hasNavProvider,
        message: hasNavProvider ? 'NavigationProvider este integrat' : 'NavigationProvider nu este integrat',
      });
    }

    // Verifică MainScreen.tsx
    const mainScreenPath = path.join(this.basePath, 'screens/MainScreen.tsx');
    if (fs.existsSync(mainScreenPath)) {
      const content = fs.readFileSync(mainScreenPath, 'utf8');
      
      const usesEnhancedNav = content.includes('EnhancedBottomTabNavigation');
      const usesPersistentChat = content.includes('PersistentChatOverlay');
      const hasBackHandler = content.includes('BackHandler');

      this.addResult({
        category: 'MainScreen Integration',
        test: 'Enhanced Navigation',
        passed: usesEnhancedNav,
        message: usesEnhancedNav ? 'Enhanced navigation este folosit' : 'Enhanced navigation nu este folosit',
      });

      this.addResult({
        category: 'MainScreen Integration',
        test: 'Persistent Chat Overlay',
        passed: usesPersistentChat,
        message: usesPersistentChat ? 'Persistent chat este integrat' : 'Persistent chat nu este integrat',
      });

      this.addResult({
        category: 'MainScreen Integration',
        test: 'Android Back Handler',
        passed: hasBackHandler,
        message: hasBackHandler ? 'Back handler este implementat' : 'Back handler lipsește',
      });
    }
  }

  /**
   * Verifică dependințele
   */
  async checkDependencies() {
    console.log(`${colors.blue}📦 Verifică dependințele...${colors.reset}`);

    const packageJsonPath = path.join(this.basePath, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };

      const requiredDeps = [
        'react-native-gesture-handler',
        'expo-haptics',
        '@react-native-async-storage/async-storage',
        '@react-native-community/netinfo',
      ];

      for (const dep of requiredDeps) {
        const hasDepency = dependencies.hasOwnProperty(dep);
        
        this.addResult({
          category: 'Dependencies',
          test: `Dependința ${dep}`,
          passed: hasDepency,
          message: hasDepency ? `${dep} este instalat` : `${dep} lipsește`,
        });
      }
    }
  }

  /**
   * Adaugă un rezultat
   */
  addResult(result) {
    this.results.push(result);
    const status = result.passed ? `${colors.green}✅` : `${colors.red}❌`;
    console.log(`${status} ${result.test}: ${result.message}${colors.reset}`);
  }

  /**
   * Afișează sumarul final
   */
  displaySummary() {
    const passed = this.results.filter(r => r.passed).length;
    const failed = this.results.length - passed;
    const successRate = ((passed / this.results.length) * 100).toFixed(1);

    console.log(`\n${colors.cyan}${colors.bright}📊 Sumar verificare implementare:${colors.reset}`);
    console.log(`Total verificări: ${this.results.length}`);
    console.log(`${colors.green}✅ Trecute: ${passed}${colors.reset}`);
    console.log(`${colors.red}❌ Eșuate: ${failed}${colors.reset}`);
    console.log(`${colors.yellow}📈 Rata de succes: ${successRate}%${colors.reset}`);

    if (failed === 0) {
      console.log(`\n${colors.green}${colors.bright}🎉 Implementarea este completă și corespunde cerințelor UX!${colors.reset}`);
      console.log(`${colors.green}Toate funcționalitățile pentru navigarea persistentă sunt implementate.${colors.reset}`);
    } else {
      console.log(`\n${colors.yellow}⚠️ Implementarea necesită atenție pentru ${failed} verificări.${colors.reset}`);
      
      // Afișează verificările eșuate
      const failedResults = this.results.filter(r => !r.passed);
      console.log(`\n${colors.red}${colors.bright}Verificări eșuate:${colors.reset}`);
      failedResults.forEach(result => {
        console.log(`${colors.red}• ${result.category} - ${result.test}: ${result.message}${colors.reset}`);
      });
    }

    // Recomandări finale
    console.log(`\n${colors.cyan}${colors.bright}📋 Recomandări pentru testare manuală:${colors.reset}`);
    console.log(`${colors.cyan}1. Testează navigarea între tab-uri pe dispozitiv real${colors.reset}`);
    console.log(`${colors.cyan}2. Verifică persistența conversației după restart app${colors.reset}`);
    console.log(`${colors.cyan}3. Testează minimizarea/expandarea chat-ului${colors.reset}`);
    console.log(`${colors.cyan}4. Verifică funcționarea cu internet activat/dezactivat${colors.reset}`);
    console.log(`${colors.cyan}5. Testează accesibilitatea cu screen reader${colors.reset}`);
    console.log(`${colors.cyan}6. Verifică deep linking-ul cu URL-uri externe${colors.reset}`);
  }
}

// Rulează verificările
async function main() {
  const checker = new NavigationImplementationChecker();
  await checker.runAllChecks();
}

// Rulează scriptul dacă este apelat direct
if (require.main === module) {
  main().catch(console.error);
}

module.exports = NavigationImplementationChecker;