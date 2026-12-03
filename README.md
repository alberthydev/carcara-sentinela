<div align="center">

<img src="https://img.shields.io/badge/status-em%20desenvolvimento-green?style=for-the-badge" />
<img src="https://img.shields.io/badge/licença-MIT-blue?style=for-the-badge" />
<img src="https://img.shields.io/badge/IFC-Videira%2FSC-darkgreen?style=for-the-badge" />
<br>
<br>
<img src="./assets/logo/carcara.png" style="width: 150px">
<br>
<img src="./assets/logo/logo_2.png" style="width: 500px">

### Sistema de Autenticação e Controle de Acesso de Veículos em Instituições Federais de Ensino

---

</div>

## Links Uteis

* [Wiki do Projeto](https://github.com/alberthydev/carcara-sentinela/wiki)
* [Documentação API](https://portal.swaggerhub.com/apis/alberthydev/carcara-sentinela-api/1.0.0?source=catalog#/Auth/post_login)

## Problema

Institutos Federais de Ensino são ambientes com grande e constante circulação de pessoas, estudantes, servidores e visitantes, o que os torna vulneráveis quando não há monitoramento adequado. Em instituições que atendem alunos menores de idade, essa vulnerabilidade é ainda mais crítica.

O cenário brasileiro de insegurança agrava esse quadro: ambientes educacionais não estão imunes à violência urbana, e muitas instituições não dispõem de recursos suficientes para garantir a proteção necessária. O modelo tradicional de segurança, baseado em intervenções manuais na guarita, é suscetível a falhas humanas, não gera registros confiáveis e não oferece suporte à tomada de decisão em tempo real.

Sabe-se que conhecer o fluxo de acesso ao ambiente estudantil é primordial para uma cultura de segurança preventiva, e é exatamente essa lacuna que o projeto busca endereçar.

---

## Proposta

O **Carcará Sentinela** propõe um ecossistema de software integrado às câmeras LPR já existentes no campus, capaz de identificar automaticamente veículos cadastrados, alertar sobre acessos não reconhecidos e fornecer um painel de controle em tempo real para a equipe de segurança.

A solução é desenvolvida em **código aberto**, focada no cadastramento de servidores, alunos e visitantes, e gerenciada pelo próprio setor responsável da instituição. Indo além de uma barreira física, o sistema atua na **prevenção de incidentes** e no **controle de acessos indevidos**, gerando registros ágeis que promovem transparência para gestores, alunos e visitantes, sem restringir o caráter público da instituição.

---

## Objetivos

- Monitorar o fluxo de acesso veicular no campus em tempo real
- Automatizar a identificação de veículos cadastrados via lógica de **Whitelist**
- Fornecer um painel de controle para a equipe de segurança
- Reduzir a dependência de intervenções manuais na guarita
- Garantir transparência e rastreabilidade dos registros de acesso

---

## Stack Tecnológica

| Camada               | Tecnologia                              |
| -------------------- | --------------------------------------- |
| Linguagem base       | JavaScript / TypeScript                 |
| Servidor / API       | Node.js + Express.js                    |
| Frontend Web         | Vue.js                                  |
| Banco de Dados       | MongoDB                                 |
| Processamento Layer 2 | Python + OpenCV + Tesseract, com perfil YOLO experimental |
| Aquisição de dados | Câmeras LPR, vídeos e RTSP opcional |

---

## Arquitetura do Sistema

```mermaid
flowchart LR
    U["Usuários e segurança"] --> A["Frontend Vue"]
    LPR["Câmeras LPR / robô Layer 1"] -->|JSON| B{"API Express"}
    A -->|JWT, HTTP e SSE| B
    V["Vídeo ou result.json Layer 2"] --> W["Vision-worker\nOpenCV + Tesseract"]
    W -->|resultado normalizado| B
    B <--> C[(MongoDB)]
    B --> D{"Camada da instituição"}
    D --> E["Layer 1\nLPR e SSE"]
    D --> F["Layer 2\nvisão computacional"]
    R["RTSP opcional\ndesativado"] -.-> W
  
    style A fill:#FFFDA1,stroke:#FFFD00
    style B fill:#D6FFDD,stroke:#00FF59
    style C fill:#EDEDED,stroke:#5E5E5E
    style D fill:#E9E8FF,stroke:#716BFF
    style E fill:#dce8f5,stroke:#aac4e0
    style F fill:#dce8f5,stroke:#aac4e0
    style W fill:#E9E8FF,stroke:#716BFF
    style R fill:#f5dcdc,stroke:#e0aaaa
```

## Camadas de recursos

Cada instituição possui uma camada configurada pela API:

- **Layer 1**: mantém o fluxo atual de câmeras LPR e os endpoints de stream/evento.
- **Layer 2**: representa instituições sem LPR. Os recursos exclusivos de LPR são bloqueados e a aquisição por visão computacional está disponível por upload de vídeo.

A camada é persistida em `Configuracao.camada` e pode ser alterada pelo endpoint autenticado de configuração. A ausência do campo em instalações existentes mantém o comportamento compatível com a Layer 1.

## Operação local

Use `docker compose -f docker-compose.dev.yml up` para desenvolvimento e `docker compose up --build` para demonstração local. Para homologação e implantação em um host Linux com HTTPS, siga o [guia de produção](docs/producao.md). A API expõe `/health` para o processo e `/health/ready` para processo e MongoDB. O vision-worker expõe `/health`.

Na **Layer 1**, o painel de segurança mantém o SSE e o robô de placas pode ser iniciado ou pausado pelas ferramentas Dev. Na **Layer 2**, o painel Dev aceita vídeo ou `result.json` para revisão pela portaria. A captura contínua RTSP fica desativada por padrão e pode ser configurada por câmera no worker.

## Estratégia de testes e visão computacional

O projeto combina testes de contrato HTTP/caixa-preta, testes unitários do vision-worker e testes de UI. A API usa Node Test Runner, `tsx` e Supertest; o worker usa Pytest; a UI usa Vitest e Vue Test Utils. Todos os fluxos devem passar por type-check e build.

O perfil experimental da Layer 2 usa YOLO para localizar veículos e placas, seleciona recortes para o Tesseract e envia o resultado para revisão. O perfil padrão usa contornos OpenCV e Tesseract. Consulte os comandos, os pesos, o formato de evidência e o benchmark no [README do worker](vision-worker/README.md).

A [apresentação](apresentacao.md) mostra o painel da portaria com dados fictícios. O [roteiro de bancada](docs/plano-banca/06-repasse.md) reproduz a demonstração local, e o [plano da banca](docs/plano-banca/ORQUESTRADOR.md) registra o estado das etapas.

### Demonstração interativa para apresentação

No sistema instalado, entre com um perfil **Dev** e abra **Ferramentas Dev → Abrir demo da portaria**. Use **Voltar ao painel** para retornar à sessão.

A demo usa dados fictícios em memória. **Iniciar apresentação** percorre cinco cenas de portaria e termina com o que pode ser medido em um piloto no campus. Na etapa de revisão, confirme a saída do veículo para seguir o roteiro. Use **Explorar cenários** para navegar livremente e **Reiniciar demo** para limpar o histórico.

Para abrir a apresentação completa da Vercel localmente:

```sh
npm ci --prefix app
npm run build:apresentacao --prefix app
npm run preview:apresentacao --prefix app
```

Na página inicial, clique em **ACESSAR DEMO** e entre com usuário e senha `demo`. No painel, use **Ver como** para alternar entre Administrador, Segurança, Servidor, Aluno e Visitante. É possível criar, editar, remover ou cancelar dados fictícios durante a sessão. Ao atualizar a página, os dados iniciais são restaurados.

No perfil **Segurança**, use **Modo de leitura** para escolher entre os exemplos de câmera LPR e motor de reconhecimento.

Na Vercel, use a raiz do repositório (`.`). O [vercel.json](vercel.json) compila o frontend estático e encaminha os caminhos ao roteador Vue. A apresentação roda no navegador e simula as leituras de placas, os dados e as operações da aplicação.

## Fluxo de Acesso Veicular

```mermaid
flowchart LR
    A([Chegada do\nVeículo]) --> B{Origem da leitura}
    B -->|Layer 1| C[Evento LPR via SSE]
    B -->|Layer 2| D[Vídeo/result.json\nVision-worker]
    C --> E[(Análise junto\nao MongoDB)]
    D --> E
    E --> F{Placa cadastrada?}
 
    F --> G[Veículo não\ncadastrado]
    F --> H[Veículo\ncadastrado]
 
    G --> I[Intervenção manual\nou cadastro rápido]
    I --> J[Entrada manual]
 
    H --> K[Autorização automática]
    K --> L[Entrada ou saída]
    J --> L
 
    style A fill:#dce8f5,stroke:#aac4e0
    style B fill:#dce8f5,stroke:#aac4e0
    style C fill:#dce8f5,stroke:#aac4e0
    style D fill:#E9E8FF,stroke:#716BFF
    style E fill:#EDEDED,stroke:#5E5E5E
    style F fill:#E9E8FF,stroke:#716BFF
    style G fill:#f5dcdc,stroke:#e0aaaa
    style I fill:#f5dcdc,stroke:#e0aaaa
    style J fill:#f5dcdc,stroke:#e0aaaa
    style H fill:#dcf5dc,stroke:#aae0aa
    style K fill:#dcf5dc,stroke:#aae0aa
    style L fill:#dce8f5,stroke:#aac4e0
```

## Fluxo do Usuário

```mermaid
flowchart LR
    L([Login]) --> R1[Possui Registro\nServidor/Aluno]
    L --> R2{Possui Registro\nde Visitante}
    L --> R3[Não possui\nRegistro]
 
    R1 --> A1[Editar/Cadastrar\nInformações]
    A1 --> BD[(Armazena\n no BD)]
 
    R2 --> A2[Quero fazer\numa visita]
    R2 --> A3[Cadastrar/Editar\nVeículos]
    A2 --> SC[Selecionar carro\ncadastrado]
    SC --> SD[Selecionar\ndata]
    SD --> BD
    A3 --> BD
 
    R3 --> TU{Tipo de Usuário\nServidor/Aluno\nou Visitante}
    TU --> V[Visitante:\nNome, Documento\ncom Foto, Placa,\nModelo e Cor]
    TU --> S[Servidor/Aluno:\nNome, Matrícula,\nDocumento com Foto,\nPlaca, Modelo e Cor]
    V --> BD
    S --> BD
 
    style L fill:#dce8f5,stroke:#aac4e0
    style SC fill:#E9E8FF,stroke:#716BFF
    style SD fill:#E9E8FF,stroke:#716BFF
    style BD fill:#EDEDED,stroke:#5E5E5E
    style S fill:#FFFDA1,stroke:#FFFD00
    style R1 fill:#FFB5D8,stroke:#FF007D
    style R2 fill:#D6FFDD,stroke:#00FF59
    style R3 fill:#FFCCCC,stroke:#FC0000
    style A1 fill:#E9E8FF,stroke:#716BFF
    style A2 fill:#dce8f5,stroke:#aac4e0
    style A3 fill:#E9E8FF,stroke:#716BFF
    style TU fill:#D6FFDD,stroke:#00FF59
    style V fill:#FFFDA1,stroke:#FFFD00
```

---

## Fluxo de testes

```mermaid
flowchart TD
    A[Alteração no projeto] --> B{Área afetada}
    B -->|API| C[Node Test Runner\nSupertest]
    B -->|Vision-worker| D[Pytest]
    B -->|Frontend| E[Vitest\nVue Test Utils]
    C --> F[Autenticação, camadas,\nacessos e recuperação]
    D --> G[Placas, ROI,\ndeduplicação e confiança]
    E --> H[Feedback e estados da UI]
    F --> I[Type-check e build]
    G --> I
    H --> I
    I --> J[Build Docker e health checks]

    style A fill:#dce8f5,stroke:#aac4e0
    style B fill:#E9E8FF,stroke:#716BFF
    style C fill:#D6FFDD,stroke:#00A83B
    style D fill:#E9E8FF,stroke:#716BFF
    style E fill:#FFFDA1,stroke:#FFFD00
    style I fill:#EDEDED,stroke:#5E5E5E
    style J fill:#dcf5dc,stroke:#aae0aa
```

## Documentação da apresentação

O documento [`apresentacao.md`](./apresentacao.md) reúne os objetivos, funcionalidades implementadas, fluxos atualizados, roteiro de demonstração, testes e limitações conhecidas.

## Equipe

| Nome             | Papel                |
| ---------------- | -------------------- |
| Hygor Marques    | Aluno pesquisador    |
| Isadora Cozendey | Aluna pesquisadora   |
| Tiago Heineck    | Professor orientador |
| Tiago Gonçalves | Professor orientador |
| Fabricio Bizzoto | Professor orientador |

> Instituto Federal Catarinense — Campus Videira/SC
> Curso Bacharelado em Ciência da Computação

---

## Cronograma

| Atividade                                                           | Fev | Mar | Abr | Mai | Jun |
| ------------------------------------------------------------------- | :-: | :-: | :-: | :-: | :-: |
| Definição do tema do projeto                                      | ✅ |    |    |    |    |
| Definição de requisitos e estudo do padrão JSON das câmeras LPR |    | ✅ |    |    |    |
| Levantamento de referências                                        |    | ✅ |    |    |    |
| Escolha das tecnologias                                             |    | ✅ |    |    |    |
| Planejamento dos procedimentos                                      |    | ✅ |    |    |    |
| Modelagem do Banco de Dados e Setup do Ambiente                     |    |    | ✅ |    |    |
| Desenvolvimento da API de Ingestão                                 |    |    | ✅ | ✅ |    |
| Desenvolvimento do App de Cadastro                                  |    |    | ✅ | ✅ |    |
| Desenvolvimento do Dashboard do Segurança                          |    |    |    | ✅ | ✅ |
| Testes de Integração e Homologação na Guarita                   |    |    |    |    | ✅ |
| Finalização do Relatório Técnico e Apresentação do PI com MVP |    |    |    |    | ✅ |

---

### Imagens do Sistema

#### Login
![login](https://github.com/alberthydev/carcara-sentinela/blob/main/assets/images_samples/login.webp)

#### Segurança
![admin](https://github.com/alberthydev/carcara-sentinela/blob/main/assets/images_samples/seguranca.webp)

#### Visitante
![seguranca](https://github.com/alberthydev/carcara-sentinela/blob/main/assets/images_samples/visitantes.webp)

---

## Referências

- CASTRO, J. P. *Segurança universitária: um desafio em tempos de insegurança.* Integração Multidisciplinar, Cap. 5. DOI: 10.63330/aurumpub.006-005
- STELZER, J. et al. *Segurança nas instituições federais de ensino: estudo de caso do IFSC Araranguá.* XVI CIGU, Arequipa, 2016.
- FERREIRA JUNIOR, A. et al. *Avanços e desafios na segurança universitária: um estudo na UFV.* Contribuciones a Las Ciencias Sociales, v. 18, n. 4, 2025.
- ANDRADE FILHO, O. E. *Violência urbana: uma análise do fenômeno na UFPB (Campus I).* Dissertação de Mestrado, UFPB, 2021.

---

<div align="center">

Desenvolvido com 💚 no **IFC Videira/SC** — 2026

</div>
