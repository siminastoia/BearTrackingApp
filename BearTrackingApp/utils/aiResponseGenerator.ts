import { PRESET_QUESTIONS, OFFLINE_RULES } from '../constants/aiAssistant';

/**
 * Generator de răspunsuri inteligente pentru asistentul AI
 */
export class AIResponseGenerator {
  
  /**
   * Generează un răspuns contextual bazat pe întrebarea utilizatorului
   */
  static generateResponse(query: string): string {
    const lowerQuery = query.toLowerCase().trim();
    
    // Analiză avansată a întrebării
    const context = this.analyzeQuery(lowerQuery);
    
    // Găsește cel mai potrivit răspuns
    const response = this.findBestResponse(context, lowerQuery);
    
    return response;
  }

  /**
   * Analizează contextul întrebării
   */
  private static analyzeQuery(query: string): QueryContext {
    const context: QueryContext = {
      topic: 'general',
      urgency: 'low',
      keywords: [],
      isQuestion: query.includes('?') || query.startsWith('ce ') || query.startsWith('cum ') || query.startsWith('când '),
      hasNegation: query.includes(' nu ') || query.includes('fără') || query.includes('lipsă')
    };

    // Detectează subiectul principal
    if (query.includes('urs') || query.includes('urși')) {
      if (query.includes('văd') || query.includes('întâlnesc') || query.includes('observ')) {
        context.topic = 'bear_encounter';
      } else if (query.includes('apropie') || query.includes('vine')) {
        context.topic = 'bear_approaching';
        context.urgency = 'high';
      } else if (query.includes('atac') || query.includes('agresiv')) {
        context.topic = 'bear_attack';
        context.urgency = 'critical';
      } else if (query.includes('pui') || query.includes('puiuți')) {
        context.topic = 'bear_cubs';
        context.urgency = 'critical';
      }
    } else if (query.includes('mâncare') || query.includes('hrană') || query.includes('camping')) {
      context.topic = 'food_safety';
    } else if (query.includes('echipament') || query.includes('spray') || query.includes('ce să port')) {
      context.topic = 'equipment';
    } else if (query.includes('protej') || query.includes('siguranță') || query.includes('previn')) {
      context.topic = 'prevention';
    } else if (query.includes('când') || query.includes('activ') || query.includes('timp')) {
      context.topic = 'bear_activity';
    }

    // Detectează cuvinte cheie importante
    const importantKeywords = [
      'urgent', 'ajutor', 'pericol', 'atacă', 'agresiv', 'apropie', 'fuge',
      'spray', 'piper', 'echipament', 'camping', 'cort', 'mâncare',
      'pădure', 'munte', 'potecă', 'noapte', 'zi', 'grup', 'singur'
    ];

    context.keywords = importantKeywords.filter(keyword => query.includes(keyword));

    return context;
  }

  /**
   * Găsește cel mai potrivit răspuns bazat pe context
   */
  private static findBestResponse(context: QueryContext, query: string): string {
    // Răspunsuri pentru situații critice
    if (context.urgency === 'critical') {
      if (context.topic === 'bear_attack') {
        return PRESET_QUESTIONS[5].answer; // Cum să reacționez la un atac
      } else if (context.topic === 'bear_cubs') {
        return PRESET_QUESTIONS[6].answer; // Ce să fac dacă găsesc pui
      }
    }

    // Răspunsuri pentru situații de urgență mare
    if (context.urgency === 'high' && context.topic === 'bear_approaching') {
      return PRESET_QUESTIONS[2].answer; // Ce fac dacă urșul se apropie
    }

    // Răspunsuri bazate pe subiect
    switch (context.topic) {
      case 'bear_encounter':
        return PRESET_QUESTIONS[0].answer;
      case 'prevention':
        return PRESET_QUESTIONS[1].answer;
      case 'food_safety':
        return PRESET_QUESTIONS[3].answer;
      case 'equipment':
        return PRESET_QUESTIONS[4].answer;
      case 'bear_activity':
        return PRESET_QUESTIONS[7].answer;
    }

    // Răspunsuri pentru întrebări specifice
    if (query.includes('spray') && (query.includes('cum') || query.includes('folosesc'))) {
      return PRESET_QUESTIONS[8].answer; // Cum folosesc spray-ul cu piper
    }

    if (query.includes('copii') || query.includes('familie') || query.includes('copil')) {
      return PRESET_QUESTIONS[9].answer; // Ce fac dacă merg cu copii
    }

    if (query.includes('zgomot') || query.includes('sunet')) {
      return this.getNoiseAdvice();
    }

    if (query.includes('grup') || query.includes('singur')) {
      return this.getGroupTravelAdvice();
    }

    if (query.includes('noapte') || query.includes('întuneric')) {
      return this.getNightSafetyAdvice();
    }

    // Răspuns general îmbunătățit
    return this.getGeneralSafetyAdvice(context);
  }



  /**
   * Sfaturi pentru zgomot preventiv
   */
  private static getNoiseAdvice(): string {
    return `ZGOMOTUL PREVENTIV în pădure:\n\n🔸 TIPURI DE ZGOMOT EFICIENTE:\n• Vorbește normal și constant\n• Cântă sau fluieră\n• Bate din palme la intervale regulate\n• Folosește clopoței pe rucsac\n\n🔸 CÂND SĂ FACI ZGOMOT:\n• În zone cu vizibilitate redusă\n• Lângă cursuri de apă zgomotoase\n• În curbe ale potecii\n• Când vântul bate spre tine\n\n🔸 CE ZGOMOTE SĂ EVITI:\n• Țipete sau sunete stridente\n• Muzică tare din boxe\n• Zgomote bruște și neregulate\n\n🔸 EXCEPȚII:\n• Nu face zgomot dacă ai văzut deja un urs\n• Taci dacă vezi pui de urs\n\n🔸 RAPORTEAZĂ ÎNTÂLNIRILE:\n• Folosește butonul de pe hartă pentru localizare\n• Informațiile ajung la Salvamont pentru monitorizare\n\nIMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație.`;
  }

  /**
   * Sfaturi pentru călătoria în grup vs singur
   */
  private static getGroupTravelAdvice(): string {
    return `CĂLĂTORIA ÎN GRUP vs SINGUR:\n\n🔸 AVANTAJELE GRUPULUI (min. 3 persoane):\n• Risc redus cu 90% de întâlniri cu urși\n• Zgomot natural care îi avertizează\n• Ajutor mutual în situații de urgență\n• Observare din mai multe unghiuri\n\n🔸 REGULI PENTRU GRUP:\n• Rămâneți aproape (max. 10m între membri)\n• Vorbiți constant între voi\n• Ultimul din grup să se uite înapoi periodic\n• Toți să aibă spray cu piper\n\n🔸 DACĂ MERGI SINGUR:\n• Risc crescut - ia măsuri suplimentare\n• Fă zgomot constant\n• Evită zonele de risc mare\n• Informează pe cineva despre traseu\n• Poartă echipament de comunicare\n\n🔸 RECOMANDARE:\n• Nu merge niciodată singur în zone cu urși\n• Grupul ideal: 4-6 persoane\n\n🔸 RESPONSABILITATE COMUNITARĂ:\n• Raportează întâlnirile prin aplicație\n• Ajută la protejarea altor drumeți\n\nIMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație.`;
  }

  /**
   * Sfaturi pentru siguranța pe timp de noapte
   */
  private static getNightSafetyAdvice(): string {
    return `SIGURANȚA PE TIMP DE NOAPTE:\n\n🔸 REGULA DE AUR:\n• EVITĂ drumeția nocturnă în zone cu urși\n• Urșii sunt mai activi seara și noaptea\n• Vizibilitatea redusă crește riscurile\n\n🔸 DACĂ EȘTI NEVOIT SĂ MERGI NOAPTEA:\n• Folosește lanternă frontală puternică\n• Fă zgomot constant și puternic\n• Mergi doar pe poteci cunoscute\n• Ai întotdeauna spray cu piper la îndemână\n\n🔸 CAMPING NOAPTEA:\n• Păstrează mâncarea la 100m de cort\n• Nu mânca în cort\n• Ține lanterna și spray-ul lângă tine\n• La orice zgomot suspect, fă zgomot și luminează\n\n🔸 DACĂ VEZI OCHI ÎN ÎNTUNERIC:\n• Nu fugi - aprinde lanterna\n• Vorbește calm și fă-te să pari mare\n• Retrage-te încet\n• Pregătește spray-ul cu piper\n\n🔸 RAPORTEAZĂ ÎNTÂLNIRILE NOCTURNE:\n• Folosește butonul de pe hartă pentru localizare\n• Întâlnirile nocturne sunt deosebit de importante\n• Informațiile ajută la monitorizarea activității\n\nIMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație.`;
  }



  /**
   * Sfaturi generale de siguranță îmbunătățite
   */
  private static getGeneralSafetyAdvice(context: QueryContext): string {
    const tips = [
      "🔸 PREVENȚIA ESTE CHEIA:\n• Fă zgomot constant când mergi prin pădure\n• Călătorește în grup de minimum 3 persoane\n• Poartă spray cu piper la îndemână\n• Evită zonele cu vizibilitate redusă",
      
      "🔸 DACĂ VEZI UN URS:\n• Nu fugi niciodată - urșii aleargă cu 50 km/h\n• Vorbește calm cu voce joasă\n• Fă-te să pari mai mare ridicând brațele\n• Retrage-te încet lateral",
      
      "🔸 ECHIPAMENT ESENȚIAL:\n• Spray cu piper (raza 3-5m)\n• Lanternă frontală cu baterii rezervă\n• Fluier puternic (min. 100 decibeli)\n• Telefon încărcat + power bank",
      
      "🔸 ZONE ȘI PERIOADE DE RISC:\n• Evită orele 6-9 și 16-20\n• Atenție sporită primăvara și toamna\n• Evită zonele cu fructe de pădure\n• Atenție lângă cursurile de apă"
    ];

    // Selectează sfaturi relevante bazate pe context
    let selectedTips = tips;
    if (context.keywords.includes('noapte')) {
      selectedTips = [tips[0], tips[1], tips[2]];
    } else if (context.keywords.includes('echipament')) {
      selectedTips = [tips[2], tips[0], tips[3]];
    }

    return `SFATURI GENERALE DE SIGURANȚĂ:\n\n${selectedTips.slice(0, 3).join('\n\n')}\n\n🔸 CONTRIBUIE LA SIGURANȚA COMUNITĂȚII:\n• Raportează orice întâlnire cu urși prin aplicație\n• Folosește butonul de pe hartă pentru localizare precisă\n• Rapoartele ajung automat la Salvamont și autorități\n\nIMPORTANT: În situații de urgență, sună 112! Pentru rapoarte la Salvamont, folosește butonul de pe hartă din aplicație.`;
  }
}

/**
 * Context pentru analiza întrebărilor
 */
interface QueryContext {
  topic: 'general' | 'bear_encounter' | 'bear_approaching' | 'bear_attack' | 'bear_cubs' | 'food_safety' | 'equipment' | 'prevention' | 'bear_activity';
  urgency: 'low' | 'medium' | 'high' | 'critical';
  keywords: string[];
  isQuestion: boolean;
  hasNegation: boolean;
}