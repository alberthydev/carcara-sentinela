# Implantação do Carcará Sentinela

O Compose de produção foi preparado para um host Linux com Docker Engine e Compose v2. O Nginx atende HTTPS na porta 443 e encaminha a API e o worker na mesma origem. MongoDB e worker usam redes do Compose e ficam sem portas publicadas. O banco usa um volume persistente e um usuário próprio para a API. O workflow de CD existente publica imagens no GHCR. O procedimento abaixo gera as imagens com as opções do ambiente no host autorizado.

## Preparar o host

1. Reserve um host Linux para homologação e defina o subdomínio. Mantenha a porta liberada apenas para a equipe durante o aceite. Para a entrada pública, aponte o DNS para o servidor, provisione um certificado válido e libere somente TCP 443 para o tráfego web. Restrinja SSH aos operadores.
2. Separe um diretório para `fullchain.pem` e `privkey.pem`, com acesso restrito. Configure o cliente de emissão para renovar os dois arquivos e, na raiz do checkout, executar `docker compose --env-file .env.production -f docker-compose.production.yml exec -T app nginx -s reload`. Se o emissor usa links simbólicos, disponibilize os arquivos reais no diretório montado.
3. Use um checkout limpo da revisão aprovada. Copie as variáveis de exemplo com permissões restritas.

   ```bash
   umask 077
   cp .env.production.example .env.production
   chmod 600 .env.production
   git rev-parse HEAD
   openssl rand -hex 32
   ```

   Defina `RELEASE` como o SHA da revisão, `APP_URL` como a origem HTTPS exata, sem barra final, e `TLS_DIR` como o caminho absoluto dos certificados. Mantenha `HTTPS_BIND_IP=127.0.0.1` para o primeiro ensaio local. Para servir a interface diretamente, configure o endereço da interface do host e restrinja a porta também no firewall de rede. Gere um valor hexadecimal distinto com `openssl rand -hex 32` para cada senha do MongoDB e para `JWT_SECRET`. Configure SMTP para habilitar recuperação de senha.

   As credenciais iniciais do MongoDB são aplicadas a um volume vazio. Em um banco existente, altere as senhas no próprio banco durante uma janela de manutenção antes de atualizar a configuração. Mantenha um banco de homologação separado e utilize contas e vídeos fictícios.

## Subir e verificar a revisão

Na raiz do checkout, use este atalho para os comandos operacionais.

```bash
dc() { docker compose --env-file .env.production -f docker-compose.production.yml "$@"; }
dc config -q
dc pull banco_dados
dc build --pull
dc up -d --no-build --pull never --wait --wait-timeout 180
dc ps
dc exec -T app nginx -t
curl --fail --show-error https://SEU_DOMINIO/api/health/ready
```

Para as próximas versões, use uma nova tag local em `RELEASE`. Registre o SHA do código, IDs das imagens geradas, digest da imagem do MongoDB, checksum da configuração e, quando aplicável, dos pesos do modelo. Defina `MONGO_IMAGE` pelo digest verificado no servidor antes da abertura pública. Preserve as imagens da última revisão validada para rollback.

### Primeira conta e aceite

- Cadastre a conta inicial pela interface como visitante. Confirme com o titular o identificador da conta por um canal autorizado. Eleve a conta pelo shell administrativo do MongoDB, usando o `ObjectId` confirmado, e faça login novamente para obter o papel atualizado.

  ```bash
  dc exec banco_dados mongosh --authenticationDatabase admin -u carcara_admin -p
  ```

  ```javascript
  db.getSiblingDB('carcara_db').visitantes.updateOne(
    { _id: ObjectId('COLE_O_ID_CONFIRMADO'), tipo: 'visitante', ativo: true },
    { $set: { tipo: 'admin' } }
  )
  ```

  Confira se exatamente um documento foi alterado. Atribua `seguranca` aos operadores conforme o cadastro da equipe. Reserve `dev` para uma conta técnica controlada que precise mudar de Layer ou testar o upload. O cadastro público é limitado a visitantes. Contas institucionais dependem de conferência e provisionamento pela administração. O login Google fica desativado nesta configuração.
- Na Layer 1, confirme o stream com uma conta de portaria e o recebimento de uma leitura autorizada. Use eventos fictícios somente em homologação. A interface de produção deixa o robô de placas desativado.
- Na Layer 2, use uma conta `dev` para verificar o processamento de vídeo e a revisão de baixa confiança. Com a configuração de visão aprovada, verifique também deduplicação, rejeição de placa sem veículo e persistência do histórico após reinício. O acesso anônimo ao worker deve retornar 401. Uma conta de visitante deve receber 403.
- Confirme o certificado pelo domínio, a recuperação de conta com SMTP, a restauração do backup e a árvore de permissões com contas distintas antes de liberar o acesso externo. Defina com a instituição o período de retenção de registros, evidências e backups antes de usar dados reais.

### Câmeras ao vivo

O primeiro deploy pode usar upload, com RTSP desativado e OpenCV como ponto de partida. Para validar captura ao vivo, o host deve alcançar a rede privada da câmera. Mantenha esse tráfego na rede da instituição ou em VPN. Use uma fonte autorizada e aprove os termos de uso dos pesos antes de promover o YOLO para produção.

Monte o diretório privado via `VISION_FILES_DIR`. Aponte `VISION_CAMERAS_FILE`, `VISION_VEHICLE_MODEL` e `VISION_PLATE_MODEL` para os respectivos arquivos sob `/vision-files`. Defina `VISION_DETECTOR=yolo`, `VISION_RTSP_ENABLED=true` e um `VISION_INGEST_TOKEN` exclusivo de pelo menos 32 caracteres para o worker e a API. Reconstrua a interface com uma nova tag ao mudar o modo RTSP. Consulte o formato das câmeras no [guia do worker](../vision-worker/README.md).

Com uma conta técnica, consulte `/vision/rtsp/status` e observe o estado da câmera, a fila e as entregas. Valide a recuperação após perda da câmera e indisponibilidade da API. Meça latência e carga com vídeos e câmeras representativos para definir a capacidade do host.

## Backup, restauração e rollback

Para um backup consistente neste MongoDB standalone, reserve uma janela sem escrita. Com o worker e a API parados, execute o dump para um diretório de backup de acesso restrito e retome os serviços.

```bash
umask 077
dc stop vision_worker api
dc exec -T banco_dados sh -c 'mongodump --username "$MONGO_INITDB_ROOT_USERNAME" --password "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --db carcara_db --gzip --archive' > carcara-backup.archive.gz
dc up -d --no-build --pull never --wait api vision_worker app
```

Confirme o código de saída do dump antes de aceitar o arquivo. Armazene a cópia cifrada fora do host. Em homologação, use o comando abaixo para ensaiar a restauração em um banco separado e vazio. Use um nome de destino diferente a cada ensaio. Confira o código de saída, as contagens e amostras das coleções restauradas com um operador autorizado.

```bash
dc exec -T banco_dados sh -c 'mongorestore --username "$MONGO_INITDB_ROOT_USERNAME" --password "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --stopOnError --gzip --archive --nsFrom "carcara_db.*" --nsTo "carcara_restore_01.*"' < carcara-backup.archive.gz
```

Para reverter a aplicação, volte ao checkout, configuração e arquivos de visão anteriores. Aponte `RELEASE` para a última revisão validada e rode `dc up -d --no-build --pull never --wait`. O nome do projeto no Compose mantém o volume do banco. Se a revisão tiver mudanças de dados ou esquema, homologue a compatibilidade com a versão anterior antes da atualização. Uma restauração sobre produção exige uma janela própria e aprovação para substituir os dados posteriores ao backup.

## Validação local em 1º de dezembro de 2026

O ensaio usou contêineres Linux no Docker Desktop, HTTPS em loopback com certificado de teste e MongoDB 8.0 com dados fictícios. Os quatro serviços ficaram saudáveis. A verificação confirmou cadastro e login, controle de acesso ao worker, evento LPR recebido via SSE, upload de vídeo encaminhado à revisão sem criar registro, backup restaurado em banco vazio e rollback de imagens com o volume preservado.

Passaram 25 testes da API, 4 de persistência com MongoDB real, 2 da interface e 34 do worker, incluindo upload YOLO com pesos de bancada. Dois testes do perfil RTSP ficaram pendentes nesta execução. O CI ganhou um teste de inicialização do Compose e autorização do worker. A implantação no servidor final ainda requer verificação do DNS, certificado público, SMTP e, se habilitada, da captura ao vivo na rede autorizada.

Referências técnicas do [Docker Compose](https://docs.docker.com/reference/cli/docker/compose/config/), [Nginx](https://nginx.org/en/docs/http/ngx_http_auth_request_module.html) e [MongoDB](https://www.mongodb.com/docs/v8.0/tutorial/backup-and-restore-tools/).
