import 'chromedriver'
import { Builder, By, until, Key } from 'selenium-webdriver'
import chrome from 'selenium-webdriver/chrome.js'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8090'
const DASHBOARD_URL = process.env.SELENIUM_DASHBOARD_URL ?? 'http://localhost:8084'
const LOGIN_BASE = process.env.SELENIUM_TEST_LOGIN_BASE ?? 'selenium.teste'
const PASSWORD = process.env.SELENIUM_TEST_PASSWORD ?? 'S3lenium#1'

// Helper para criar usuário/filial via API de loja (endpoint público)
async function createUserAndFilial(login) {
  const payload = {
    nome: `Selenium ${login}`,
    login,
    senha: PASSWORD,
    ativo: true,
  }

  const response = await fetch(`${API_BASE_URL}/api/FILIAL`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Não foi possível criar usuário/filial: ${response.status} ${text}`)
  }

  return response.json()
}

// Helper para criar ferramenta via API
async function createFerramenta(token, nome, filialId) {
  const payload = {
    codigoProduto: `PROD-${Date.now()}`,
    valor: 99.99,
    marca: 'Selenium',
    nome,
    qtdPacote: 1,
    filial: {
      idFilial: filialId,
    },
  }

  const response = await fetch(`${API_BASE_URL}/api/FERRAMENTA`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Não foi possível criar ferramenta: ${response.status} ${text}`)
  }

  return response.json()
}

// Helper para criar material via API
async function createMaterial(token, nome, filialId) {
  const payload = {
    codigoProduto: `MAT-${Date.now()}`,
    valor: 49.99,
    cor: 'Cinza',
    nome,
    materiaPrima: 'Concreto',
    filial: {
      idFilial: filialId,
    },
  }

  const response = await fetch(`${API_BASE_URL}/api/MATERIAL-CONSTRUCAO`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Não foi possível criar material: ${response.status} ${text}`)
  }

  return response.json()
}

;(async () => {
  const timestamp = Date.now()
  const login = `${LOGIN_BASE}-${timestamp}`

  console.log('\n========================================')
  console.log('  TESTE SELENIUM - SUITE COMPLETA')
  console.log('========================================\n')

  console.log('📋 Preparando dados de teste...')

  // Criar usuário/filial (são a mesma entidade neste sistema)
  console.log(`  → Criando usuário/filial: ${login}`)
  const filial = await createUserAndFilial(login)
  const filialNome = `Selenium ${login}`

  console.log('  ✓ Usuário/Filial criados!\n')

  const isHeadless = process.env.SELENIUM_HEADLESS !== 'false'

  const chromeOptions = new chrome.Options()
    .addArguments('--no-sandbox')
    .addArguments('--disable-dev-shm-usage')
    .addArguments('--window-size=1280,720')

  if (isHeadless) {
    chromeOptions.addArguments('--headless=new')
  }

  const driver = await new Builder().forBrowser('chrome').setChromeOptions(chromeOptions).build()

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

  // Helper para fechar modais usando JavaScript - abordagem agressiva
  const closeModal = async () => {
    // Forçar fechamento removendo elementos do DOM se necessário
    await driver.executeScript(() => {
      // Tentar fechar via ESC no documento
      document.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Escape',
        code: 'Escape',
        keyCode: 27,
        which: 27,
        bubbles: true,
        cancelable: true
      }))
    })
    await sleep(300)

    // Se ainda existir overlay, remover do DOM
    await driver.executeScript(() => {
      const overlays = document.querySelectorAll('[data-slot="dialog-overlay"]')
      overlays.forEach(el => el.parentElement?.removeChild(el))

      const dialogs = document.querySelectorAll('[role="dialog"]')
      dialogs.forEach(el => el.parentElement?.removeChild(el))

      // Remover qualquer portal do Radix
      const portals = document.querySelectorAll('[data-radix-portal]')
      portals.forEach(el => el.parentElement?.removeChild(el))
    })
    await sleep(300)
  }

  let testsPassed = 0
  let testsFailed = 0
  let authToken = null

  const runTest = async (name, testFn) => {
    try {
      console.log(`\n🧪 ${name}`)
      await testFn()
      console.log(`   ✓ Passou!`)
      testsPassed++
    } catch (error) {
      console.error(`   ✗ Falhou: ${error.message}`)
      testsFailed++
    }
  }

  try {
    // ============================================
    // TESTE 1: LOGIN
    // ============================================
    await runTest('Teste de Login', async () => {
      console.log('   → Abrindo página de login...')
      await driver.get(`${DASHBOARD_URL}/login`)
      await sleep(1000)

      console.log('   → Preenchendo credenciais...')
      await driver.findElement(By.id('login')).sendKeys(login)
      await sleep(500)
      await driver.findElement(By.id('senha')).sendKeys(PASSWORD)
      await sleep(500)

      console.log('   → Clicando em entrar...')
      await driver.findElement(By.css('button[type="submit"]')).click()
      await sleep(1000)

      // Verificar se chegou no dashboard
      await driver.wait(until.elementLocated(By.css('input[placeholder="Buscar em todo o sistema..."]')), 10000)
      await sleep(1000)

      // Capturar token do localStorage para criar dados de teste
      authToken = await driver.executeScript(() => {
        const stored = window.localStorage.getItem('store-management-dashboard/auth')
        if (stored) {
          const parsed = JSON.parse(stored)
          return parsed.token
        }
        return null
      })
    })

    // Criar dados de teste após login (precisa do token)
    if (authToken) {
      console.log('\n📋 Criando dados adicionais de teste...')

      const ferramentaNome = `Ferramenta Selenium ${timestamp}`
      console.log(`  → Criando ferramenta: ${ferramentaNome}`)
      await createFerramenta(authToken, ferramentaNome, filial.idFilial)

      const materialNome = `Material Selenium ${timestamp}`
      console.log(`  → Criando material: ${materialNome}`)
      await createMaterial(authToken, materialNome, filial.idFilial)

      console.log('  ✓ Dados criados!')

      // Recarregar a página para ver os novos dados
      await driver.navigate().refresh()
      await sleep(2000)
    }

    // ============================================
    // TESTE 2: DASHBOARD - Verificar elementos
    // ============================================
    await runTest('Dashboard - Elementos presentes', async () => {
      // Verificar cards de estatísticas
      console.log('   → Verificando cards de estatísticas...')
      await driver.wait(until.elementLocated(By.xpath("//*[contains(text(), 'Total de Filiais')]")), 5000)
      await driver.wait(until.elementLocated(By.xpath("//*[contains(text(), 'Ferramentas')]")), 5000)
      await driver.wait(until.elementLocated(By.xpath("//*[contains(text(), 'Materiais')]")), 5000)
      await sleep(1000)

      // Verificar gráfico
      console.log('   → Verificando gráfico...')
      await driver.wait(until.elementLocated(By.xpath("//*[contains(text(), 'Itens por Filial')]")), 5000)
      await sleep(500)

      // Verificar ações rápidas
      console.log('   → Verificando ações rápidas...')
      await driver.wait(until.elementLocated(By.xpath("//*[contains(text(), 'Ações Rápidas')]")), 5000)
      await sleep(500)
    })

    // ============================================
    // TESTE 3: NAVEGAÇÃO - Filiais
    // ============================================
    await runTest('Navegação - Página de Filiais', async () => {
      console.log('   → Clicando no menu Filiais...')
      const filiaisLink = await driver.findElement(By.xpath("//a[contains(@href, '/filiais')]"))
      await filiaisLink.click()
      await sleep(1000)

      // Verificar se está na página de filiais
      await driver.wait(until.elementLocated(By.xpath("//h1[text()='Filiais']")), 5000)
      await sleep(1000)

      // Verificar se a filial criada aparece na tabela
      console.log('   → Verificando filial na tabela...')
      await driver.wait(until.elementLocated(By.xpath(`//*[contains(text(), '${filialNome}')]`)), 5000)
      await sleep(500)
    })

    // ============================================
    // TESTE 4: FILIAIS - Abrir modal de nova filial
    // ============================================
    await runTest('Filiais - Abrir modal de nova filial', async () => {
      try {
        console.log('   → Clicando em Nova Filial...')
        const novaFilialBtn = await driver.findElement(By.xpath("//button[contains(text(), 'Nova Filial')]"))
        await novaFilialBtn.click()
        await sleep(1000)

        // Verificar se o modal abriu (título do modal é "Nova Filial")
        await driver.wait(until.elementLocated(By.xpath("//h2[text()='Nova Filial']")), 5000)
        await sleep(500)
      } finally {
        // Sempre fechar o modal
        console.log('   → Fechando modal...')
        await closeModal()
        await sleep(500)
      }
    })

    // ============================================
    // TESTE 5: NAVEGAÇÃO - Ferramentas
    // ============================================
    await runTest('Navegação - Página de Ferramentas', async () => {
      console.log('   → Clicando no menu Ferramentas...')
      const ferramentasLink = await driver.findElement(By.xpath("//a[contains(@href, '/ferramentas')]"))
      await ferramentasLink.click()
      await sleep(1000)

      // Verificar se está na página de ferramentas
      await driver.wait(until.elementLocated(By.xpath("//h1[text()='Ferramentas']")), 5000)
      await sleep(1000)
    })

    // ============================================
    // TESTE 6: FERRAMENTAS - Abrir modal de nova ferramenta
    // ============================================
    await runTest('Ferramentas - Abrir modal de nova ferramenta', async () => {
      try {
        console.log('   → Clicando em Nova Ferramenta...')
        const novaFerramentaBtn = await driver.findElement(By.xpath("//button[contains(text(), 'Nova Ferramenta')]"))
        await novaFerramentaBtn.click()
        await sleep(1000)

        // Verificar se o modal abriu (título do modal é "Nova Ferramenta")
        await driver.wait(until.elementLocated(By.xpath("//h2[text()='Nova Ferramenta']")), 5000)
        await sleep(500)
      } finally {
        // Sempre fechar o modal
        console.log('   → Fechando modal...')
        await closeModal()
        await sleep(500)
      }
    })

    // ============================================
    // TESTE 7: NAVEGAÇÃO - Materiais
    // ============================================
    await runTest('Navegação - Página de Materiais', async () => {
      console.log('   → Clicando no menu Materiais...')
      const materiaisLink = await driver.findElement(By.xpath("//a[contains(@href, '/materiais')]"))
      await materiaisLink.click()
      await sleep(1000)

      // Verificar se está na página de materiais
      await driver.wait(until.elementLocated(By.xpath("//h1[text()='Materiais']")), 5000)
      await sleep(1000)
    })

    // ============================================
    // TESTE 8: MATERIAIS - Abrir modal de novo material
    // ============================================
    await runTest('Materiais - Abrir modal de novo material', async () => {
      try {
        console.log('   → Clicando em Novo Material...')
        const novoMaterialBtn = await driver.findElement(By.xpath("//button[contains(text(), 'Novo Material')]"))
        await novoMaterialBtn.click()
        await sleep(1000)

        // Verificar se o modal abriu (título do modal é "Novo Material")
        await driver.wait(until.elementLocated(By.xpath("//h2[text()='Novo Material']")), 5000)
        await sleep(500)
      } finally {
        // Sempre fechar o modal
        console.log('   → Fechando modal...')
        await closeModal()
        await sleep(500)
      }
    })

    // ============================================
    // TESTE 9: VOLTAR AO DASHBOARD
    // ============================================
    await runTest('Navegação - Voltar ao Dashboard', async () => {
      console.log('   → Clicando no menu Dashboard...')
      const dashboardLink = await driver.findElement(By.xpath("//a[contains(@href, '/') and contains(text(), 'Dashboard')]"))
      await dashboardLink.click()
      await sleep(1000)

      // Verificar se voltou ao dashboard
      await driver.wait(until.elementLocated(By.xpath("//*[contains(text(), 'Ações Rápidas')]")), 5000)
      await sleep(500)
    })

    // ============================================
    // TESTE 10: DROPDOWN DE FILIAIS NO HEADER
    // ============================================
    await runTest('Header - Dropdown de filiais', async () => {
      console.log('   → Abrindo dropdown de filiais...')
      const filialSelect = await driver.findElement(By.css('button[role="combobox"]'))
      await filialSelect.click()
      await sleep(1000)

      // Verificar se as opções aparecem
      await driver.wait(until.elementLocated(By.xpath("//*[contains(text(), 'Todas as filiais')]")), 5000)
      await sleep(500)

      // Fechar dropdown
      const actions1 = driver.actions({ async: true })
      await actions1.sendKeys(Key.ESCAPE).perform()
      await sleep(500)
    })

    // ============================================
    // TESTE 11: MENU DO USUÁRIO
    // ============================================
    await runTest('Header - Menu do usuário', async () => {
      console.log('   → Abrindo menu do usuário...')
      const userButton = await driver.findElement(By.xpath(`//button[contains(., '${login}')]`))
      await userButton.click()
      await sleep(1000)

      // Verificar se o menu abriu
      await driver.wait(until.elementLocated(By.xpath("//*[contains(text(), 'Minha Conta')]")), 5000)
      await sleep(500)

      // Verificar botão de sair
      await driver.wait(until.elementLocated(By.xpath("//*[contains(text(), 'Sair')]")), 5000)
      await sleep(500)

      // Fechar menu
      const actions2 = driver.actions({ async: true })
      await actions2.sendKeys(Key.ESCAPE).perform()
      await sleep(500)
    })

    // ============================================
    // TESTE 12: LOGOUT
    // ============================================
    await runTest('Logout', async () => {
      console.log('   → Abrindo menu do usuário...')
      const userButton = await driver.findElement(By.xpath(`//button[contains(., '${login}')]`))
      await userButton.click()
      await sleep(1000)

      console.log('   → Clicando em Sair...')
      const logoutBtn = await driver.findElement(By.xpath("//*[contains(text(), 'Sair')]"))
      await logoutBtn.click()
      await sleep(1000)

      // Verificar se voltou para login
      await driver.wait(until.elementLocated(By.id('login')), 10000)
      await sleep(1000)
    })

  } catch (error) {
    console.error('\n❌ Erro inesperado:', error)
    process.exitCode = 1
  } finally {
    await driver.quit()

    // Resumo dos testes
    console.log('\n========================================')
    console.log('  RESUMO DOS TESTES')
    console.log('========================================')
    console.log(`  ✓ Passou: ${testsPassed}`)
    console.log(`  ✗ Falhou: ${testsFailed}`)
    console.log(`  Total: ${testsPassed + testsFailed}`)
    console.log('========================================\n')

    if (testsFailed > 0) {
      process.exitCode = 1
    }
  }
})()
