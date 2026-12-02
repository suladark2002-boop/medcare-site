(() => {
  'use strict';

  const PREFIX = 'medcare_';
  const getList = (key) => {
    try {
      const value = JSON.parse(localStorage.getItem(PREFIX + key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch (_) { return []; }
  };
  const setList = (key, value) => localStorage.setItem(PREFIX + key, JSON.stringify(value));
  const todayLocal = () => {
    const date = new Date();
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  };

  const phrases = [
    ['Басты бет', 'Главная'], ['Дәрігерге жазылу', 'Запись к врачу'], ['Көрсеткіштер', 'Показатели'],
    ['Бейне оқу', 'Обучение'], ['Байланыс', 'Контакты'], ['Жеке кабинет', 'Личный кабинет'], ['Негізгі мәзір', 'Основная навигация'],
    ['Тілді таңдау', 'Выбор языка'], ['Денсаулық кеңесі', 'Советы о здоровье'], ['Пайдалы мақалалар', 'Полезные статьи'],
    ['Жиі қойылатын сұрақтар', 'Часто задаваемые вопросы'], ['Жауаптарды жылдам табыңыз', 'Быстрые ответы на вопросы'],
    ['Денсаулық көрсеткіштері — MedCare', 'Показатели здоровья — MedCare'], ['Дәрігерге жазылу — MedCare', 'Запись к врачу — MedCare'],
    ['Бейне оқу — MedCare', 'Обучение — MedCare'], ['Байланыс — MedCare', 'Контакты — MedCare'], ['Жеке кабинет — MedCare', 'Личный кабинет — MedCare'],
    ['MEDCARE ҚАБЫЛДАУЫ', 'ЗАПИСЬ MEDCARE'], ['Өзіңізге маман таңдаңыз', 'Выберите специалиста'],
    ['Карточканы басып, дәрігер туралы мәліметті қарап шығыңыз.', 'Нажмите на карточку, чтобы узнать о враче.'],
    ['Дәрігерді іздеу', 'Поиск врача'], ['Аты немесе мамандығы', 'Имя или специальность'], ['Мамандық', 'Специальность'],
    ['Барлық мамандық', 'Все специальности'], ['Кез келген күн', 'Любой день'], ['Дүйсенбі', 'Понедельник'], ['Сейсенбі', 'Вторник'],
    ['Сәрсенбі', 'Среда'], ['Бейсенбі', 'Четверг'], ['Жұма', 'Пятница'], ['Сенбі', 'Суббота'],
    ['Кесте — демо ақпарат. Бос уақытты жазылу алдында нақтылаңыз.', 'Расписание демонстрационное. Уточните свободное время перед записью.'],
    ['Терапевт', 'Терапевт'], ['Кардиолог', 'Кардиолог'], ['Невролог', 'Невролог'], ['Педиатр', 'Педиатр'],
    ['12 жыл тәжірибе', '12 лет опыта'], ['9 жыл тәжірибе', '9 лет опыта'], ['15 жыл тәжірибе', '15 лет опыта'], ['7 жыл тәжірибе', '7 лет опыта'],
    ['Мәліметін көру', 'Подробнее'], ['ТАҢДАЛҒАН МАМАН', 'ВЫБРАННЫЙ СПЕЦИАЛИСТ'], ['Жазылу формасына өту', 'Перейти к форме записи'],
    ['Қабылдауға жазылу', 'Записаться на прием'], ['Аты-жөні', 'ФИО'], ['Телефон', 'Телефон'], ['Таңдалған дәрігер', 'Выбранный врач'],
    ['Жоғарыдан дәрігерді таңдаңыз', 'Сначала выберите врача выше'], ['Күні мен уақыты', 'Дата и время'], ['Жазылу', 'Записаться'],
    ['Менің жазылуларым', 'Мои записи'], ['КЕЛЕСІ ҚАБЫЛДАУ', 'СЛЕДУЮЩИЙ ПРИЕМ'], ['Әзірге қабылдау жоспарланбаған', 'Пока нет запланированных приемов'],
    ['Жазылғаннан кейін еске салғыш осы жерде көрінеді.', 'После записи здесь появится напоминание.'], ['Күнтізбеге қосу', 'Добавить в календарь'],
    ['Денсаулық көрсеткіштері', 'Показатели здоровья'], ['Пульс (соққы/мин)', 'Пульс (уд/мин)'], ['Жоғарғы қысым', 'Верхнее давление'],
    ['Төменгі қысым', 'Нижнее давление'], ['Салмақ (кг)', 'Вес (кг)'], ['Бой (см)', 'Рост (см)'], ['Сақтау', 'Сохранить'],
    ['Демо деректер', 'Демо-данные'], ['Динамика', 'Динамика'], ['Пульс', 'Пульс'], ['Жоғарғы қысым', 'Верхнее давление'],
    ['Орташа пульс', 'Средний пульс'], ['Орташа қысым', 'Среднее давление'], ['Соңғы салмақ', 'Последний вес'],
    ['КҮНДЕЛІКТІ ӘДЕТТЕР', 'ЕЖЕДНЕВНЫЕ ПРИВЫЧКИ'], ['Денсаулық күнделігі', 'Дневник здоровья'],
    ['Ұйқы, су, қадам және көңіл күйді белгілеп, соңғы 7 күнді бақылаңыз.', 'Отмечайте сон, воду, шаги и настроение, чтобы отслеживать последние 7 дней.'],
    ['Дерек осы браузерде сақталады', 'Данные сохраняются в этом браузере'], ['Күні', 'Дата'], ['Ұйқы (сағат)', 'Сон (часы)'],
    ['Су (стақан)', 'Вода (стаканы)'], ['Қадам саны', 'Количество шагов'], ['Көңіл күй', 'Настроение'], ['Тамаша', 'Отлично'],
    ['Жақсы', 'Хорошо'], ['Орташа', 'Средне'], ['Шаршадым', 'Устал(а)'], ['Көңілсіз', 'Плохое'], ['Күнді сақтау', 'Сохранить день'],
    ['Соңғы 7 күн', 'Последние 7 дней'], ['Өз жазбаларыңыз бойынша', 'По вашим записям'], ['Бұл күнделік өзіндік бақылауға арналған, диагноз қоймайды.', 'Дневник предназначен для самонаблюдения и не ставит диагноз.'],
    ['Кемінде 2 өлшем қосыңыз', 'Добавьте не менее 2 измерений'], ['Күніне қалай теңдестірілген тамақтану керек?', 'Как сбалансированно питаться каждый день?'],
    ['Табақтағы ақуыз, көкөніс және күрделі көмірсулар үлесін қарапайым ережемен жоспарлаңыз.', 'Планируйте белки, овощи и сложные углеводы на тарелке по простому правилу.'],
    ['Көрсеткіштерді тексеру →', 'Проверить показатели →'], ['Таңдаулыларға сақтау', 'В избранное'], ['Таңдаулы мақалалар', 'Избранные статьи'],
    ['Жылдық денсаулық тексерісін өткізіп алмаңыз', 'Не пропускайте ежегодный осмотр'],
    ['Қан қысымы, пульс және жеке факторлар бойынша бақылау ерте белгілерді байқауға көмектеседі.', 'Контроль давления, пульса и личных факторов помогает заметить ранние признаки.'],
    ['Аурудың алдын алу', 'Профилактика'], ['Алғашқы көмек', 'Первая помощь'], ['Шұғыл жағдайда алғашқы әрекет', 'Что делать в экстренной ситуации'],
    ['Бетіңіздің қауіпсіздігіне көз жеткізіп, 103 немесе жергілікті жедел жәрдем қызметіне хабарласыңыз.', 'Убедитесь в безопасности места и позвоните по номеру 103 или в местную скорую помощь.'],
    ['Жиі қойылатын сұрақтар →', 'Часто задаваемые вопросы →'], ['Дәрігерге қабылдауға қалай дайындалу керек?', 'Как подготовиться к приему врача?'],
    ['Талдауды қалай тапсыруға болады?', 'Как сдать анализы?'], ['Өткен уақытқа жазылуға болмайды', 'Нельзя записаться на прошедшее время'],
    ['Сіз сәтті жазылдыңыз!', 'Вы успешно записаны!'], ['Өшіру', 'Удалить'], ['Деректерді жүктеу қатесі:', 'Ошибка загрузки данных:'],
    ['Демо режимі: деректер тек осы браузерде сақталады.', 'Демо-режим: данные сохраняются только в этом браузере.'],
    ['Деректер Docker-дегі MySQL базасында сақталады.', 'Данные сохраняются в базе MySQL в Docker.'], ['Уақыты', 'Время'],
    ['Қабылдау саны', 'Количество приемов'], ['Бүгін', 'сегодня'], ['жазба жоқ', 'нет записей'], ['жазба', 'запись'],
    ['сағат', 'ч'], ['стақан', 'стак.'], ['қадам', 'шагов'], ['Ұйқы', 'Сон'], ['Су', 'Вода'], ['Қадам', 'Шаги'],
    ['Көңіл күй', 'Настроение'], ['Апта бойынша жазба әлі жоқ. Алдымен бүгінгі күнді сақтаңыз.', 'За эту неделю записей пока нет. Сначала сохраните данные за сегодня.'],
    ['Таңдаулыға қостыңыз', 'Добавлено в избранное'], ['Таңдаулылардан алып тастадыңыз', 'Удалено из избранного'],
    ['Маман табылмады. Іздеу шартын өзгертіңіз.', 'Врачи не найдены. Измените параметры поиска.'],
    ['Келесі қабылдау', 'Следующий прием'], ['Қабылдау', 'Прием'], ['Уақыт', 'Время'], ['Қате', 'Ошибка'],
    ['Байланыс және пациент пікірлері', 'Контакты и отзывы пациентов'], ['Алматыдағы орталықтың мекенжайы, жұмыс уақыты және карта.', 'Адрес центра в Алматы, часы работы и карта.'],
    ['Пациент тәжірибесі', 'Опыт пациентов'], ['Пікірлер мен бағалар', 'Отзывы и оценки'], ['Алматы қаласының картасы', 'Карта города Алматы'],
    ['Алматы картасы', 'Карта Алматы'], ['Мекенжай', 'Адрес'], ['Алматы қ., Абай даңғылы, 58', 'г. Алматы, проспект Абая, 58'],
    ['Жұмыс уақыты', 'Часы работы'], ['Картаны ашу', 'Открыть карту'], ['Оң жақтағы картаны басыңыз — Google Maps Алматыны ашады.', 'Нажмите на карту справа — Google Maps откроет Алматы.'],
    ['Алматы қаласы', 'Город Алматы'], ['Алматы', 'Алматы'], ['Google Maps-та ашу', 'Открыть в Google Maps'], ['Қалай жұмыс істейді?', 'Как это работает?'],
    ['Дәрігерді таңда', 'Выберите врача'], ['Мамандық пен уақытты өзің белгілейсің.', 'Вы сами выберете специальность и время.'],
    ['Бір форма — және қабылдау брондалды.', 'Одна форма — и прием забронирован.'], ['Бақыла', 'Следите'], ['Көрсеткіштер графикпен көрінеді.', 'Показатели отображаются на графике.'],
    ['Үйреніңіз және пайдалы кеңес алыңыз', 'Учитесь и получайте полезные советы'],
    ['Денсаулық туралы қысқа сабақтарды, мақалаларды және жиі қойылатын жауаптарды бір жерден табыңыз.', 'Короткие уроки о здоровье, статьи и ответы на частые вопросы — в одном месте.'],
    ['Бейне оқыту орталығы', 'Центр видеообучения'], ['Күнделікті денсаулық туралы пайдалы тақырыптарды қысқа бейнесабақтардан көріңіз.', 'Смотрите короткие видеоуроки о здоровье и полезных привычках.'],
    ['қысқа сабақ', 'коротких урока'], ['Қоректену', 'Питание'], ['Психикалық денсаулық', 'Психическое здоровье'], ['Ұзақ өмір', 'Долголетие'],
    ['Қант денсаулыққа қалай әсер етеді?', 'Как сахар влияет на здоровье?'], ['Қандағы қант деңгейі мен оның ағзаға әсері туралы қысқа сабақ.', 'Короткий урок об уровне сахара в крови и его влиянии на организм.'],
    ['Сабақты көру', 'Смотреть урок'], ['Стресс миға қалай әсер етеді?', 'Как стресс влияет на мозг?'], ['Стрестің ми, сезім және мінез-құлыққа ықпалы.', 'Влияние стресса на мозг, эмоции и поведение.'],
    ['Бақытты және ұзақ өмірдің сыры', 'Секрет счастливой и долгой жизни'], ['Жақын қарым-қатынас денсаулық пен өмір ұзақтығына қалай әсер етеді.', 'Как близкие отношения влияют на здоровье и продолжительность жизни.'],
    ['Бейне сабақ', 'Видеоурок'], ['Жабу', 'Закрыть'], ['Дұрыс тамақтану', 'Правильное питание'],
    ['Жиі қойылатын сұрақтар', 'Часто задаваемые вопросы'], ['Өткен талдау, дәрі-дәрмектер тізімі және негізгі шағымдарыңыз туралы жазба алыңыз. Ағымдағы белгілерді және олардың басталған уақытын еске сақтаңыз.', 'Возьмите результаты прошлых анализов и список лекарств, запишите основные жалобы. Вспомните симптомы и когда они начались.'],
    ['Жазылу бөлімі арқылы маман таңдап, күн мен уақытты көрсетіңіз. Нәтиже болғаннан кейін жеке кабинеттің деректер бөлімін тексеріңіз.', 'Выберите специалиста в разделе записи и укажите дату и время. Результаты можно проверить в личном кабинете.'],
    ['Денсаулық көрсеткіштерін қалай енгіземін?', 'Как внести показатели здоровья?'],
    ['«Көрсеткіштер» бетіне өтіп, пульс, қан қысымы, салмақ және бойды енгізіңіз. Деректер динамика графигінде көрсетіледі.', 'Перейдите на страницу «Показатели», внесите пульс, давление, вес и рост. Данные отобразятся на графике.'],
    ['Көрсеткіштер кестеден тыс болса не істеу керек?', 'Что делать, если показатели вне нормы?'],
    ['Өлшемді демалған күйде қайта алыңыз. Ұзақ сақталған ауытқу болса немесе ауыртпалық бар болса, дәрігерге жүгініңіз. Сайт диагноз қоймайды.', 'Повторите измерение в состоянии покоя. При длительном отклонении или плохом самочувствии обратитесь к врачу. Сайт не ставит диагноз.'],
    ['Жеке кабинет', 'Личный кабинет'], ['Қабылдау жазылымдары мен соңғы енгізілген денсаулық мәліметтері.', 'Записи на прием и последние внесенные данные о здоровье.'],
    ['Пациент кабинеті', 'Кабинет пациента'], ['Жазылуды басқару', 'Управление записями'], ['Жазылу жоқ', 'Нет записей'],
    ['Дәрігерді таңдап, қабылдау уақытын брондаңыз.', 'Выберите врача и забронируйте время приема.'], ['Соңғы талдау', 'Последнее измерение'],
    ['Дерек жоқ', 'Нет данных'], ['Көрсеткіштер бетінен өлшем қосыңыз.', 'Добавьте измерение на странице показателей.'], ['Жалпы жазылулар', 'Всего записей'],
    ['Сіз жасаған қабылдау брондары.', 'Ваши записи на прием.'], ['Сәлем!', 'Здравствуйте!'], ['Денсаулығыңды', 'За здоровьем'],
    ['бірге бақылайық', 'следим вместе'], ['Дәрігерге 30 секундта жазыл, пульс пен қан қысымыңды бақыла, графиктен өзгерісті көр.', 'Запишитесь к врачу за 30 секунд, следите за пульсом и давлением и смотрите динамику на графике.'],
    ['Көрсеткіштерді бақылау', 'Следить за показателями'], ['Денсаулық индексі', 'Индекс здоровья'], ['соққы/мин', 'уд/мин'], ['Жазылу белсенділігі', 'Активность записей'],
    ['Жоспар', 'План'], ['Алдыңғы ай', 'Предыдущий месяц'], ['Келесі ай', 'Следующий месяц'], ['Таңдалған күн', 'Выбранная дата'],
    ['Күнді басып, қабылдауларды қараңыз.', 'Нажмите на дату, чтобы посмотреть приемы.'], ['Осы күнге жазылу', 'Записаться на эту дату'],
    ['Жүйелік тексеру · демо режимі', 'Системная проверка · демо-режим'], ['BioScan бақылау панелі', 'Панель BioScan'],
    ['Сақталған пульс пен қысымды көрсетеді. Нақты сенсор өлшемі немесе медициналық қорытынды емес.', 'Показывает сохраненные пульс и давление. Это не измерение датчика и не медицинское заключение.'],
    ['Демо тексерісті бастау', 'Запустить демо-проверку'], ['Сақталған өлшем күтілуде', 'Ожидается сохраненное измерение'], ['Қанықтылық', 'Насыщение'],
    ['Ақпарат үшін басыңыз', 'Нажмите, чтобы узнать подробнее'], ['ҰЙҚЫ', 'СОН'], ['БЕЛСЕНДІЛІК', 'АКТИВНОСТЬ'],
    ['ҚАЛПЫНА КЕЛУ', 'ВОССТАНОВЛЕНИЕ'], ['СТРЕСС', 'СТРЕСС'], ['ТАМАҚТАНУ', 'ПИТАНИЕ'], ['ДЕНЕ БӨЛІГІ', 'ОБЛАСТЬ ТЕЛА'],
    ['Аймақты таңдаңыз', 'Выберите область'], ['Сары нүктені басқанда осы жерден қысқаша ақпарат көрінеді.', 'Нажмите на желтую точку, чтобы увидеть краткую информацию.'],
    ['ЭКГ үлгісі', 'Образец ЭКГ'], ['Демо сигнал', 'Демо-сигнал'], ['Температура дерегі', 'Данные температуры'], ['Өлшенбеген', 'Не измерялась'],
    ['ҚОСЫМША ДЕМО', 'ДОПОЛНИТЕЛЬНОЕ ДЕМО'], ['Камерамен фото скан', 'Сканирование фото камерой'],
    ['Камера әзірге қосылмаған', 'Камера пока не включена'], ['Түсірілімді бастау үшін батырманы басыңыз', 'Нажмите кнопку, чтобы начать съемку'],
    ['Камераны қосу', 'Включить камеру'], ['Фотоға түсіру', 'Сделать фото'], ['Камераны жабу', 'Выключить камеру'],
    ['Камера тек өзіңіз бастаған кезде қосылады.', 'Камера включится только после вашего действия.'], ['Фото дайын. Бұл тек визуалды демо; диагноз не өлшем анықталмайды.', 'Фото готово. Это только визуальное демо: диагноз и измерения не определяются.'],
    ['дәрігер', 'врачей'], ['мамандық', 'специальностей'], ['% ұнатты', '% понравилось'], ['Дәрігер таңдау', 'Выбрать врача'],
    ['Маманмен қабылдауға жазылыңыз', 'Запишитесь на прием к специалисту'], ['Өлшемдеріңізді енгізіп, бақылаңыз', 'Вносите и отслеживайте свои измерения'],
    ['Бейне оқу және кеңес', 'Видео и советы'], ['Сабақтар мен пайдалы мақалалар', 'Уроки и полезные статьи'],
    ['Дүйсенбі–Жұма: 08:00–20:00', 'Понедельник–Пятница: 08:00–20:00'], ['Сенбі–Жексенбі: 09:00–18:00', 'Суббота–Воскресенье: 09:00–18:00'],
    ['Google Maps-та Алматы қаласын ашу', 'Открыть Алматы в Google Maps'], ['Қант денсаулыққа қалай әсер етеді? сабағын көру', 'Смотреть урок «Как сахар влияет на здоровье?»'],
    ['Стресс миға қалай әсер етеді? сабағын көру', 'Смотреть урок «Как стресс влияет на мозг?»'], ['Бақытты және ұзақ өмірдің сыры сабағын көру', 'Смотреть урок «Секрет счастливой и долгой жизни»'],
    ['Бас', 'Голова'], ['Кеуде', 'Грудь'], ['Қол', 'Рука'], ['Іш', 'Живот'], ['Аяқ', 'Нога'],
    ['Бас аймағы туралы ақпарат', 'Информация об области головы'], ['Кеуде аймағы туралы ақпарат', 'Информация об области груди'],
    ['Қол аймағы туралы ақпарат', 'Информация об области руки'], ['Іш аймағы туралы ақпарат', 'Информация об области живота'], ['Аяқ аймағы туралы ақпарат', 'Информация об области ноги'],
    ['Ми сезім мүшелерімен бірге ойлау мен қимылдарды үйлестіруге қатысады.', 'Мозг вместе с органами чувств участвует в мышлении и координации движений.'],
    ['Кеуде қуысында жүрек пен өкпе орналасқан. Жүрек қанды айдайды, өкпе тыныс алуға қатысады.', 'В грудной клетке находятся сердце и легкие. Сердце перекачивает кровь, легкие участвуют в дыхании.'],
    ['Қол мен иық затты ұстауға, көтеруге және түрлі қимыл жасауға көмектеседі.', 'Рука и плечо помогают держать и поднимать предметы, а также выполнять движения.'],
    ['Іш аймағында ас қорыту мүшелері орналасқан. Ас қорыту тағамды қоректік заттарға ыдыратады.', 'В области живота находятся органы пищеварения. Пищеварение расщепляет пищу на питательные вещества.'],
    ['Аяқтар денені тіреп, тұруға және жүруге қатысады.', 'Ноги поддерживают тело, помогают стоять и ходить.'],
    ['Ұйқы ағзаға тынығуға және қалпына келуге көмектеседі. Ұйқы ұзақтығы құрылғыдан не қолмен енгізілген деректен алынады; әзірге дерек жоқ.', 'Сон помогает организму отдыхать и восстанавливаться. Длительность берется с устройства или вводится вручную; данных пока нет.'],
    ['Белсенділік күн ішіндегі қимыл мен жаттығуды көрсетеді. Қадам саны не жаттығу мәліметі қосылмаған.', 'Активность показывает движение и тренировки за день. Данные о шагах или тренировках не добавлены.'],
    ['Қалпына келу ұйқы, белсенділік және демалыс туралы дерекпен бағаланады. Қазір мәлімет енгізілмеген, сондықтан пайыз көрсетілмейді.', 'Восстановление оценивается по данным сна, активности и отдыха. Данных пока нет, поэтому процент не отображается.'],
    ['Стресс — ағзаның қысымға беретін жауабы. Деңгейді бағалау үшін өлшем немесе арнайы дерек қажет. Қазір бұл бетте стресс өлшемі енгізілмеген.', 'Стресс — реакция организма на нагрузку. Для оценки уровня нужны измерения или специальные данные. На этой странице измерения стресса не добавлены.'],
    ['Тамақтану дерегі тағам күнделігіне сүйенеді. Бұл демо бетте ас мәзірі енгізілмеген.', 'Данные о питании берутся из пищевого дневника. В демо-версии рацион не добавлен.'],
    ['Аккаунтқа кіру немесе тіркелу', 'Вход или регистрация'], ['Жеке денсаулық жазбаларыңыз аккаунтыңызда сақталады.', 'Личные записи о здоровье будут храниться в вашем аккаунте.'],
    ['Аккаунт әрекеті', 'Действия аккаунта'], ['Кіру', 'Войти'], ['Тіркелу', 'Регистрация'],
    ['Тіркелу PHP және MySQL сервері іске қосылғанда жұмыс істейді.', 'Регистрация работает при запущенном сервере PHP и MySQL.'],
    ['Электрондық пошта', 'Электронная почта'], ['Құпиясөз', 'Пароль'], ['Аккаунтқа кіру', 'Войти в аккаунт'],
    ['Құпиясөз (кемінде 8 таңба)', 'Пароль (не менее 8 символов)'], ['Құпиясөзді қайталаңыз', 'Повторите пароль'], ['Шығу', 'Выйти'],
    ['Аты-жөніңізді 2–120 таңба аралығында енгізіңіз.', 'Введите имя длиной от 2 до 120 символов.'],
    ['Электрондық пошта мекенжайын дұрыс енгізіңіз.', 'Введите корректный адрес электронной почты.'],
    ['Құпиясөз кемінде 8 таңбадан тұруы керек.', 'Пароль должен содержать не менее 8 символов.'],
    ['Бұл электрондық пошта бұрын тіркелген. Кіру бөлімін пайдаланыңыз.', 'Эта почта уже зарегистрирована. Воспользуйтесь входом.'],
    ['Электрондық пошта немесе құпиясөз қате.', 'Неверная почта или пароль.'], ['Жүйеге кіріңіз.', 'Войдите в аккаунт.'],
    ['Қауіпсіздік токені жарамсыз. Бетті жаңартыңыз.', 'Защитный токен недействителен. Обновите страницу.'],
    ['Деректерді сақтау үшін жүйеге кіріңіз.', 'Войдите, чтобы сохранять данные.']
  ];
  const toRussian = new Map(phrases);
  const toKazakh = new Map(phrases.map(([kk, ru]) => [ru, kk]));
  let language = localStorage.getItem(PREFIX + 'language') === 'ru' ? 'ru' : 'kk';

  const translateNode = (node) => {
    const leading = (node.nodeValue.match(/^\s*/) || [''])[0];
    const trailing = (node.nodeValue.match(/\s*$/) || [''])[0];
    const raw = node.nodeValue.slice(leading.length, node.nodeValue.length - trailing.length || undefined);
    const translated = (language === 'ru' ? toRussian : toKazakh).get(raw);
    if (translated && translated !== raw) node.nodeValue = leading + translated + trailing;
  };
  const translateDocument = () => {
    document.documentElement.lang = language;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) translateNode(walker.currentNode);
    const attributes = ['placeholder', 'aria-label', 'title', 'data-region', 'data-info', 'data-title'];
    document.querySelectorAll('*').forEach((element) => attributes.forEach((name) => {
      const value = element.getAttribute(name);
      const translated = (language === 'ru' ? toRussian : toKazakh).get(value);
      if (translated) element.setAttribute(name, translated);
    }));
    const title = (language === 'ru' ? toRussian : toKazakh).get(document.title);
    if (title) document.title = title;
    document.querySelectorAll('[data-language]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
    document.querySelectorAll('.favorite-toggle').forEach(updateFavoriteButton);
  };

  document.querySelectorAll('[data-language]').forEach((button) => button.addEventListener('click', () => {
    language = button.dataset.language;
    localStorage.setItem(PREFIX + 'language', language);
    translateDocument();
    window.dispatchEvent(new CustomEvent('medcare-language-change', { detail: { language } }));
    if (typeof window.renderFavorites === 'function') window.renderFavorites();
    if (typeof window.renderWellness === 'function') window.renderWellness();
    if (typeof window.renderNextReminder === 'function') window.renderNextReminder();
  }));
  translateDocument();
  new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) translateNode(node);
    else if (node.nodeType === Node.ELEMENT_NODE) {
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) translateNode(walker.currentNode);
      const attrs = ['placeholder', 'aria-label', 'title', 'data-region', 'data-info', 'data-title'];
      node.querySelectorAll('*').forEach((element) => attrs.forEach((name) => {
        const value = element.getAttribute(name);
        const translated = (language === 'ru' ? toRussian : toKazakh).get(value);
        if (translated) element.setAttribute(name, translated);
      }));
    }
  }))).observe(document.body, { childList: true, subtree: true });

  // Search and filter the doctor list using the demo workdays shown on each card.
  const doctorBox = document.getElementById('doctors');
  if (doctorBox) {
    const search = document.getElementById('doctorSearch');
    const specialty = document.getElementById('specialtyFilter');
    const day = document.getElementById('dayFilter');
    const schedules = [[1, 3, 5], [2, 4, 6], [1, 4], [2, 5]];
    const names = { kk: ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'], ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] };
    const none = document.createElement('p');
    none.className = 'doctor-empty note';
    none.textContent = 'Маман табылмады. Іздеу шартын өзгертіңіз.';
    doctorBox.after(none);
    doctorBox.querySelectorAll('.doc').forEach((card) => {
      const days = schedules[Number(card.dataset.i)] || [];
      card.dataset.scheduleDays = days.join(',');
      const note = document.createElement('small');
      note.className = 'doc-schedule';
      note.dataset.scheduleIndex = card.dataset.i;
      card.append(note);
    });
    const updateScheduleLabels = () => doctorBox.querySelectorAll('.doc-schedule').forEach((note) => {
      const days = schedules[Number(note.dataset.scheduleIndex)] || [];
      note.textContent = (language === 'ru' ? 'Прием: ' : 'Қабылдау: ') + days.map((n) => names[language][n - 1]).join(', ');
    });
    updateScheduleLabels();
    window.addEventListener('medcare-language-change', updateScheduleLabels);
    const filterDoctors = () => {
      const query = (search.value || '').trim().toLocaleLowerCase();
      let visible = 0;
      doctorBox.querySelectorAll('.doc').forEach((card) => {
        const matchesText = card.textContent.toLocaleLowerCase().includes(query);
        const matchesSpecialty = !specialty.value || card.querySelector('p').textContent === specialty.value;
        const matchesDay = !day.value || card.dataset.scheduleDays.split(',').includes(day.value);
        card.hidden = !(matchesText && matchesSpecialty && matchesDay);
        if (!card.hidden) visible++;
      });
      none.hidden = visible > 0;
    };
    [search, specialty, day].forEach((control) => control.addEventListener('input', filterDoctors));
    [specialty, day].forEach((control) => control.addEventListener('change', filterDoctors));
    filterDoctors();
  }

  // Seven-day personal wellness diary. It only graphs values the visitor entered.
  const wellnessForm = document.getElementById('wellnessForm');
  if (wellnessForm) {
    const dateInput = document.getElementById('wellnessDate');
    dateInput.value = todayLocal();
    const read = () => getList('wellnessJournal');
    const metricInfo = [
      { key: 'sleep', kk: 'Ұйқы', ru: 'Сон', max: 12, unitKk: 'сағ', unitRu: 'ч' },
      { key: 'water', kk: 'Су', ru: 'Вода', max: 12, unitKk: 'стақан', unitRu: 'стак.' },
      { key: 'steps', kk: 'Қадам', ru: 'Шаги', max: 10000, unitKk: 'қадам', unitRu: 'шагов' },
      { key: 'mood', kk: 'Көңіл күй', ru: 'Настроение', max: 5, unitKk: '', unitRu: '' }
    ];
    const moodValue = { great: 5, good: 4, okay: 3, tired: 2, low: 1 };
    const moodLabels = { great: ['Тамаша', 'Отлично'], good: ['Жақсы', 'Хорошо'], okay: ['Орташа', 'Средне'], tired: ['Шаршадым', 'Устал(а)'], low: ['Көңілсіз', 'Плохое'] };
    const chart = document.getElementById('wellnessCharts');
    const render = () => {
      const records = read();
      const byDate = new Map(records.map((row) => [row.date, row]));
      const days = Array.from({ length: 7 }, (_, index) => {
        const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (6 - index));
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      });
      if (!records.length) {
        chart.innerHTML = '<p class="wellness-empty">Апта бойынша жазба әлі жоқ. Алдымен бүгінгі күнді сақтаңыз.</p>';
        return;
      }
      chart.innerHTML = metricInfo.map((metric) => {
        const title = language === 'ru' ? metric.ru : metric.kk;
        const bars = days.map((iso) => {
          const row = byDate.get(iso);
          const raw = row && row[metric.key] != null ? row[metric.key] : null;
          const amount = metric.key === 'mood' && row ? moodValue[row.mood] : Number(raw);
          const label = row ? (metric.key === 'mood' ? (moodLabels[row.mood] || ['—', '—'])[language === 'ru' ? 1 : 0] : String(raw) + ' ' + (language === 'ru' ? metric.unitRu : metric.unitKk)) : '—';
          const percent = raw == null ? 0 : Math.max(7, Math.min(100, (amount / metric.max) * 100));
          const d = new Date(iso + 'T12:00:00');
          const dayLabel = new Intl.DateTimeFormat(language === 'ru' ? 'ru-RU' : 'kk-KZ', { weekday: 'short' }).format(d);
          return '<div class="wellness-day' + (raw == null ? ' is-empty' : '') + '" title="' + iso + ': ' + label + '"><span class="wellness-bar-value">' + label + '</span><div class="wellness-bar-track"><i style="height:' + percent + '%"></i></div><small>' + dayLabel + '</small></div>';
        }).join('');
        return '<section class="wellness-metric"><h4>' + title + '</h4><div class="wellness-bars">' + bars + '</div></section>';
      }).join('');
    };
    window.renderWellness = render;
    const fillDay = () => {
      const row = read().find((item) => item.date === dateInput.value);
      if (!row) { const selectedDate = dateInput.value; wellnessForm.reset(); dateInput.value = selectedDate || todayLocal(); return; }
      document.getElementById('sleepHours').value = row.sleep;
      document.getElementById('waterGlasses').value = row.water;
      document.getElementById('dailySteps').value = row.steps;
      document.getElementById('dailyMood').value = row.mood;
    };
    dateInput.addEventListener('change', fillDay);
    wellnessForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const record = {
        date: dateInput.value,
        sleep: Number(document.getElementById('sleepHours').value),
        water: Number(document.getElementById('waterGlasses').value),
        steps: Number(document.getElementById('dailySteps').value),
        mood: document.getElementById('dailyMood').value
      };
      const rows = read().filter((row) => row.date !== record.date);
      rows.push(record); rows.sort((a, b) => a.date.localeCompare(b.date));
      try { setList('wellnessJournal', rows); render(); if (typeof toast === 'function') toast(language === 'ru' ? 'Запись за день сохранена' : 'Күндік жазба сақталды'); }
      catch (_) { if (typeof toast === 'function') toast(language === 'ru' ? 'Не удалось сохранить данные в браузере' : 'Деректі браузерде сақтау мүмкін болмады'); }
    });
    render();
  }

  // Article bookmarks are stored locally and linked back to the article cards.
  const favoriteButtons = document.querySelectorAll('.favorite-toggle');
  const savedSection = document.getElementById('savedArticles');
  const savedList = document.getElementById('savedArticleList');
  function updateFavoriteButton(button) {
    const saved = getList('favorite_articles').includes(button.dataset.favoriteId);
    button.setAttribute('aria-pressed', String(saved));
    button.textContent = (saved ? '★ ' : '☆ ') + (language === 'ru' ? (saved ? 'В избранном' : 'В избранное') : (saved ? 'Таңдаулыларда' : 'Таңдаулыларға сақтау'));
  }
  function renderFavorites() {
    if (!savedList || !savedSection) return;
    const saved = getList('favorite_articles');
    const cards = Array.from(document.querySelectorAll('.article-card'));
    savedList.innerHTML = '';
    saved.forEach((id) => {
      const card = cards.find((item) => item.querySelector('[data-favorite-id]')?.dataset.favoriteId === id);
      if (!card) return;
      const link = document.createElement('a');
      link.href = 'learning.html#article-' + id;
      link.textContent = card.querySelector('h3')?.textContent || id;
      const remove = document.createElement('button');
      remove.type = 'button'; remove.className = 'favorite-remove';
      remove.textContent = language === 'ru' ? 'Убрать' : 'Алып тастау';
      remove.addEventListener('click', () => {
        setList('favorite_articles', getList('favorite_articles').filter((item) => item !== id));
        renderFavorites();
      });
      const row = document.createElement('div'); row.className = 'favorite-row'; row.append(link, remove); savedList.append(row);
    });
    savedSection.hidden = !savedList.children.length;
    favoriteButtons.forEach(updateFavoriteButton);
  }
  favoriteButtons.forEach((button) => button.addEventListener('click', () => {
    const id = button.dataset.favoriteId;
    const saved = getList('favorite_articles');
    const exists = saved.includes(id);
    setList('favorite_articles', exists ? saved.filter((item) => item !== id) : [...saved, id]);
    renderFavorites();
    if (typeof toast === 'function') toast(language === 'ru' ? (exists ? 'Удалено из избранного' : 'Добавлено в избранное') : (exists ? 'Таңдаулылардан алып тастадыңыз' : 'Таңдаулыға қостыңыз'));
  }));
  window.renderFavorites = renderFavorites;
  renderFavorites();

  // Download an iCalendar reminder for the nearest upcoming appointment.
  const reminderTitle = document.getElementById('reminderTitle');
  const reminderText = document.getElementById('reminderText');
  const reminderButton = document.getElementById('reminderDownload');
  if (reminderButton) {
    let nextAppointment = null;
    const renderReminder = async () => {
      try {
        const rows = typeof loadRows === 'function' ? await loadRows('appointments') : getList('appointments');
        nextAppointment = rows.filter((row) => row.visit_at && new Date(row.visit_at) > new Date()).sort((a, b) => new Date(a.visit_at) - new Date(b.visit_at))[0] || null;
        if (!nextAppointment) {
          reminderTitle.textContent = language === 'ru' ? 'Пока нет запланированных приемов' : 'Әзірге қабылдау жоспарланбаған';
          reminderText.textContent = language === 'ru' ? 'После записи здесь появится напоминание.' : 'Жазылғаннан кейін еске салғыш осы жерде көрінеді.';
          reminderButton.hidden = true;
          return;
        }
        const visit = new Date(nextAppointment.visit_at);
        const dateText = new Intl.DateTimeFormat(language === 'ru' ? 'ru-RU' : 'kk-KZ', { dateStyle: 'long', timeStyle: 'short' }).format(visit);
        reminderTitle.textContent = nextAppointment.doctor || (language === 'ru' ? 'Прием у врача' : 'Дәрігер қабылдауы');
        reminderText.textContent = (language === 'ru' ? 'Ближайшая запись: ' : 'Жақын қабылдау: ') + dateText + (language === 'ru' ? '. Напоминание за 30 минут.' : '. 30 минут бұрын еске салады.');
        reminderButton.hidden = false;
      } catch (_) {
        reminderTitle.textContent = language === 'ru' ? 'Не удалось загрузить запись' : 'Қабылдауды жүктеу мүмкін болмады';
        reminderText.textContent = language === 'ru' ? 'Проверьте соединение и обновите страницу.' : 'Байланысты тексеріп, бетті жаңартыңыз.';
        reminderButton.hidden = true;
      }
    };
    window.renderNextReminder = renderReminder;
    window.addEventListener('appointment-added', renderReminder);
    window.addEventListener('appointment-deleted', renderReminder);
    reminderButton.addEventListener('click', () => {
      if (!nextAppointment) return;
      const start = new Date(nextAppointment.visit_at);
      const end = new Date(start.getTime() + 30 * 60 * 1000);
      const stamp = (date) => date.getFullYear() + String(date.getMonth() + 1).padStart(2, '0') + String(date.getDate()).padStart(2, '0') + 'T' + String(date.getHours()).padStart(2, '0') + String(date.getMinutes()).padStart(2, '0') + '00';
      const escapeIcs = (value) => String(value).replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');
      const title = (language === 'ru' ? 'Прием: ' : 'Қабылдау: ') + (nextAppointment.doctor || 'MedCare');
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MedCare//Appointment Reminder//KK', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@medcare.local', 'DTSTAMP:' + stamp(new Date()), 'DTSTART:' + stamp(start), 'DTEND:' + stamp(end), 'SUMMARY:' + escapeIcs(title), 'DESCRIPTION:' + escapeIcs(language === 'ru' ? 'Прием в MedCare' : 'MedCare дәрігер қабылдауы'), 'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:' + escapeIcs(language === 'ru' ? 'Прием через 30 минут' : 'Қабылдауға 30 минут қалды'), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'medcare-appointment.ics'; anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (typeof toast === 'function') toast(language === 'ru' ? 'Напоминание добавлено в загрузки календаря' : 'Еске салғыш күнтізбе файлына дайын');
    });
    renderReminder();
  }

  // Lightweight bilingual FAQ assistant; all replies stay in this browser.
  const chatRoot = document.createElement('div');
  chatRoot.className = 'medcare-chat';
  chatRoot.innerHTML = '<button class="chat-launcher" type="button" aria-expanded="false" aria-controls="medcareChatPanel"><span aria-hidden="true">✦</span><b></b><i aria-hidden="true">●</i></button><section class="medcare-chat-panel" id="medcareChatPanel" role="dialog" aria-modal="false" hidden><header class="chat-head"><span class="chat-avatar" aria-hidden="true">M</span><div><b class="chat-title"></b><small class="chat-status"></small></div><button class="chat-close" type="button" aria-label="Жабу">×</button></header><div class="chat-messages" aria-live="polite" aria-relevant="additions"></div><div class="chat-suggestions"></div><form class="chat-form"><input class="chat-input" type="text" maxlength="300" autocomplete="off" required><button class="chat-send" type="submit" aria-label="Жіберу">➤</button></form><p class="chat-disclaimer"></p></section>';
  document.body.append(chatRoot);
  const launcher = chatRoot.querySelector('.chat-launcher');
  const panel = chatRoot.querySelector('.medcare-chat-panel');
  const closeChat = chatRoot.querySelector('.chat-close');
  const messagesBox = chatRoot.querySelector('.chat-messages');
  const suggestionsBox = chatRoot.querySelector('.chat-suggestions');
  const chatForm = chatRoot.querySelector('.chat-form');
  const chatInput = chatRoot.querySelector('.chat-input');
  const chatCopy = {
    kk: {
      launch: 'Сұрақ қою', title: 'MedCare көмекшісі', status: 'Онлайн · жедел жауап',
      placeholder: 'Сұрағыңызды жазыңыз…', send: 'Жіберу', close: 'Жабу',
      disclaimer: 'Ақпараттық көмекші. Диагноз қоймайды; шұғыл жағдайда 103 нөміріне хабарласыңыз.',
      greeting: 'Сәлем! Мен сайт бөлімдері туралы көмектесемін. Қандай сұрағыңыз бар?',
      suggestions: ['Дәрігерге қалай жазыламын?', 'Келесі қабылдауды қалай көремін?', 'Мекенжай қайда?', 'BioScan не істейді?'],
      answers: {
        emergency: 'Егер жағдай шұғыл болса немесе қатты ауырсыну болса, чатпен күтпей 103 нөміріне қоңырау шалыңыз. Бұл бот жедел медициналық көмек көрсете алмайды.',
        doctor: 'Дәрігерді аты немесе мамандығы бойынша іздеп, қабылдау күнін сүзгіден таңдаңыз. Карточканы басып, маманды таңдап, формаға аты-жөніңіз бен байланыс деректерін енгізіңіз.',
        schedule: 'Дәрігер карточкасында қабылдау күндері көрсетіледі. Бұл кесте демо ақпарат, сондықтан нақты бос уақытты орталықтан нақтылаңыз.',
        reminder: 'Жақын қабылдау жазылулар тізімінің үстінде көрсетіледі. «Күнтізбеге қосу» батырмасы 30 минут бұрын ескертетін файлды жүктейді.',
        cancel: 'Өзгерту немесе жазылудан бас тарту үшін «Менің жазылуларым» бөліміндегі өшіру батырмасын басыңыз. Қайта жазылу үшін дәрігерді жаңадан таңдаңыз.',
        address: 'MedCare орталығының көрсетілген мекенжайы: Алматы қаласы, Абай даңғылы, 58. Байланыс бетінде картаны бассаңыз, Google Maps ашылады.',
        hours: 'Жұмыс уақыты: дүйсенбі–жұма 08:00–20:00, сенбі–жексенбі 09:00–18:00.',
        diary: '«Көрсеткіштер» бетінде күн сайын ұйқы, су, қадам және көңіл күйді енгізуге болады. Апталық график тек өзіңіз сақтаған деректерден құралады.',
        scan: 'BioScan — сайттағы демонстрациялық көрініс. Камераны өзіңіз қосып фото түсіре аласыз, бірақ фото диагноз қоймайды және көрсеткіштерді өлшемейді.',
        health: 'Пульс пен қан қысымы өлшемдерін «Көрсеткіштер» бетінде сақтап, динамикасын қарай аласыз. Бұл құрал диагноз қоймайды; денсаулыққа қатысты күмән болса дәрігерге жүгініңіз.',
        learning: '«Бейне оқу» бөлімінде қысқа сабақтар мен пайдалы мақалалар бар. Мақалаларды ☆ батырмасымен сақтап қоюға болады.',
        favorites: 'Мақаланы ☆ батырмасымен таңдаулыларға қосыңыз. Сақталған мақалалар тізімі «Бейне оқу» бетіндегі мақалалардың астында көрінеді.',
        profile: '«Жеке кабинет» бөлімінде келесі қабылдау, соңғы енгізілген денсаулық деректері және жазылулар саны көрсетіледі.',
        privacy: 'Демо сайтта күнделік пен таңдаулылар осы браузердің жадында сақталады. Нақты пациент деректерін енгізбеңіз.',
        language: 'Тілді жоғарғы мәзірдегі ҚАЗ немесе РУС батырмасымен ауыстырыңыз. Таңдауыңыз осы браузерде сақталады.',
        hello: 'Сәлем! Дәрігерге жазылу, мекенжай, BioScan немесе денсаулық күнделігі туралы сұрай аласыз.',
        fallback: 'Бұл сұраққа дайын жауабым жоқ. Сайт бөлімдерін қарап көріңіз немесе байланыс бетіне өтіп, орталыққа хабарласыңыз.'
      },
      links: { doctor: 'Дәрігерлерді қарау', schedule: 'Дәрігерлердің кестесі', reminder: 'Менің қабылдауларым', cancel: 'Менің жазылуларым', address: 'Карта мен байланыс', diary: 'Денсаулық күнделігі', scan: 'BioScan ашу', health: 'Көрсеткіштерді ашу', learning: 'Оқу материалдары', favorites: 'Мақалаларды қарау', profile: 'Жеке кабинет', privacy: 'Деректер туралы', contact: 'Байланыс беті' }
    },
    ru: {
      launch: 'Задать вопрос', title: 'Помощник MedCare', status: 'Онлайн · быстрые ответы',
      placeholder: 'Напишите вопрос…', send: 'Отправить', close: 'Закрыть',
      disclaimer: 'Информационный помощник. Не ставит диагноз; в экстренной ситуации звоните 103.',
      greeting: 'Здравствуйте! Я помогу с разделами сайта. Что вас интересует?',
      suggestions: ['Как записаться к врачу?', 'Как увидеть следующий прием?', 'Где находится центр?', 'Что делает BioScan?'],
      answers: {
        emergency: 'Если ситуация срочная или боль сильная, не ждите ответа в чате — позвоните по номеру 103. Бот не оказывает экстренную медицинскую помощь.',
        doctor: 'Найдите врача по имени или специальности и выберите день приема. Нажмите на карточку врача, затем заполните форму записи.',
        schedule: 'Дни приема указаны в карточках врачей. Это демонстрационное расписание, уточните свободное время в центре.',
        reminder: 'Ближайший прием отображается над списком записей. Кнопка «Добавить в календарь» скачивает файл с напоминанием за 30 минут.',
        cancel: 'Чтобы отменить запись, нажмите кнопку удаления рядом с ней в разделе «Мои записи». Для новой записи снова выберите врача.',
        address: 'Указанный адрес MedCare: город Алматы, проспект Абая, 58. Нажмите на карту на странице контактов, чтобы открыть Google Maps.',
        hours: 'Часы работы: понедельник–пятница 08:00–20:00, суббота–воскресенье 09:00–18:00.',
        diary: 'На странице «Показатели» можно ежедневно вносить сон, воду, шаги и настроение. Недельный график строится только по сохраненным вами данным.',
        scan: 'BioScan — демонстрационный экран сайта. Можно включить камеру и сделать фото, но фото не ставит диагноз и не измеряет показатели.',
        health: 'Сохраняйте пульс и давление на странице «Показатели», чтобы отслеживать динамику. Сайт не ставит диагноз; если есть сомнения по здоровью, обратитесь к врачу.',
        learning: 'В разделе «Обучение» находятся короткие уроки и полезные статьи. Нажмите ☆, чтобы сохранить статью в избранное.',
        favorites: 'Нажмите ☆ на карточке, чтобы сохранить статью. Список избранного появится под статьями на странице «Обучение».',
        profile: 'В «Личном кабинете» отображаются ближайший прием, последние внесенные показатели здоровья и количество записей.',
        privacy: 'В демо-версии дневник и избранное хранятся в памяти этого браузера. Не вводите реальные медицинские данные.',
        language: 'Переключите язык кнопками ҚАЗ или РУС в верхнем меню. Выбор сохранится в этом браузере.',
        hello: 'Здравствуйте! Спросите о записи к врачу, адресе, BioScan или дневнике здоровья.',
        fallback: 'У меня пока нет готового ответа на этот вопрос. Посмотрите разделы сайта или откройте страницу контактов.'
      },
      links: { doctor: 'Посмотреть врачей', schedule: 'Расписание врачей', reminder: 'Мои приемы', cancel: 'Мои записи', address: 'Карта и контакты', diary: 'Дневник здоровья', scan: 'Открыть BioScan', health: 'Открыть показатели', learning: 'Учебные материалы', favorites: 'Посмотреть статьи', profile: 'Личный кабинет', privacy: 'О данных', contact: 'Страница контактов' }
    }
  };
  const chatHistory = [];
  const addChatMessage = (from, text, link) => chatHistory.push({ from, text, link });
  addChatMessage('assistant', { kk: chatCopy.kk.greeting, ru: chatCopy.ru.greeting });
  const renderChatMessages = () => {
    messagesBox.replaceChildren();
    chatHistory.forEach((message) => {
      const bubble = document.createElement('div');
      bubble.className = 'chat-message ' + message.from;
      const text = document.createElement('p');
      text.textContent = typeof message.text === 'string' ? message.text : message.text[language];
      bubble.append(text);
      if (message.link) {
        const link = document.createElement('a');
        link.className = 'chat-action'; link.href = message.link.href;
        link.textContent = message.link.label[language]; bubble.append(link);
      }
      messagesBox.append(bubble);
    });
    messagesBox.scrollTop = messagesBox.scrollHeight;
  };
  const renderChatUi = () => {
    const copy = chatCopy[language];
    launcher.querySelector('b').textContent = copy.launch;
    chatRoot.querySelector('.chat-title').textContent = copy.title;
    chatRoot.querySelector('.chat-status').textContent = copy.status;
    chatInput.placeholder = copy.placeholder;
    chatInput.setAttribute('aria-label', copy.placeholder);
    chatForm.querySelector('.chat-send').setAttribute('aria-label', copy.send);
    closeChat.setAttribute('aria-label', copy.close);
    chatRoot.querySelector('.chat-disclaimer').textContent = copy.disclaimer;
    suggestionsBox.replaceChildren();
    copy.suggestions.forEach((suggestion) => {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = suggestion;
      button.addEventListener('click', () => sendChat(suggestion)); suggestionsBox.append(button);
    });
    renderChatMessages();
  };
  const responseFor = (question) => {
    const q = question.toLocaleLowerCase();
    const includes = (...terms) => terms.some((term) => q.includes(term));
    if (includes('103', 'жедел жәрдем', 'скорую', 'скорая помощь', 'скорой помощи', 'срочно', 'шұғыл', 'қатты ауырып', 'не могу дышать', 'тяжело дышать')) return { key: 'emergency' };
    if (includes('еске салғыш', 'напоминан', 'күнтізбеге', 'календар', 'следующий прием', 'келесі қабылдау')) return { key: 'reminder', href: 'appointment.html' };
    if (includes('жұмыс уақыты', 'сағат нешеге', 'график', 'расписан', 'часы работ')) return { key: 'hours', href: 'contact.html' };
    if (includes('бос уақыт', 'қай күндері қабылдай', 'когда принимает', 'свободное время', 'расписание врачей')) return { key: 'schedule', href: 'appointment.html' };
    if (includes('бас тарт', 'болдырма', 'өшіру', 'отмен', 'удалить запись')) return { key: 'cancel', href: 'appointment.html' };
    if (includes('таңдаулы', 'избран', 'сақтаған мақала', 'сохранить стать')) return { key: 'favorites', href: 'learning.html#articles' };
    if (includes('жеке кабинет', 'профиль', 'личный кабинет', 'менің деректерім')) return { key: 'profile', href: 'profile.html' };
    if (includes('дерек сақта', 'жеке мәлімет', 'қауіпсіздік', 'хранится', 'хранятся', 'личные данные', 'конфиденц')) return { key: 'privacy' };
    if (includes('дәрігер', 'врач', 'доктор', 'жазыл', 'запис', 'прием', 'приём')) return { key: 'doctor', href: 'appointment.html' };
    if (includes('мекенжай', 'адрес', 'алматы', 'карта', 'қайда', 'где находится', 'орналасқан')) return { key: 'address', href: 'contact.html' };
    if (includes('күнделік', 'стақан', 'су іш', 'қадам', 'ұйқы', 'дневник', 'шаг', 'вода', 'сон', 'настроен')) return { key: 'diary', href: 'health.html' };
    if (includes('bioscan', 'биоскан', 'скан', 'камера', 'фото')) return { key: 'scan', href: 'index.html' };
    if (includes('қысым', 'пульс', 'стресс', 'көрсеткіш', 'давлен', 'показател', 'сердц')) return { key: 'health', href: 'health.html' };
    if (includes('мақала', 'бейне', 'сабақ', 'оқыту', 'статья', 'обучен', 'урок', 'видео')) return { key: 'learning', href: 'learning.html' };
    if (includes('тіл', 'орыс', 'қазақ', 'язык', 'русск', 'казах')) return { key: 'language' };
    if (includes('сәлем', 'салем', 'привет', 'здравств', 'hello')) return { key: 'hello' };
    return { key: 'fallback', href: 'contact.html' };
  };
  function sendChat(question) {
    const clean = question.trim(); if (!clean) return;
    addChatMessage('user', clean);
    const response = responseFor(clean);
    const link = response.href ? { href: response.href, label: { kk: chatCopy.kk.links[response.key], ru: chatCopy.ru.links[response.key] } } : null;
    addChatMessage('assistant', { kk: chatCopy.kk.answers[response.key], ru: chatCopy.ru.answers[response.key] }, link);
    chatInput.value = '';
    renderChatMessages();
  }
  chatForm.addEventListener('submit', (event) => { event.preventDefault(); sendChat(chatInput.value); });
  launcher.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open; launcher.setAttribute('aria-expanded', String(open));
    if (open) chatInput.focus();
  });
  closeChat.addEventListener('click', () => { panel.hidden = true; launcher.setAttribute('aria-expanded', 'false'); launcher.focus(); });
  panel.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeChat.click(); });
  window.addEventListener('medcare-language-change', renderChatUi);
  renderChatUi();

  // Server-backed accounts use PHP sessions and never store passwords in browser storage.
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  if (loginForm && registerForm) {
    const authSection = document.querySelector('.auth-section');
    const authStatus = document.getElementById('authStatus');
    const accountSection = document.getElementById('account');
    const tabs = document.querySelectorAll('[data-auth-mode]');
    const signedIn = document.getElementById('authSignedIn');
    const logoutButton = document.getElementById('authLogout');
    let csrfToken = '';
    let statusKind = 'server';
    let statusError = '';
    const setAuthStatus = (kind, error = '') => {
      statusKind = kind; statusError = error;
      if (kind === 'server') authStatus.textContent = language === 'ru' ? 'Регистрация работает при запущенном сервере PHP и MySQL.' : 'Тіркелу PHP және MySQL сервері іске қосылғанда жұмыс істейді.';
      else if (kind === 'ready') authStatus.textContent = language === 'ru' ? 'Войдите или создайте аккаунт. Данные защищены паролем и сохраняются на сервере.' : 'Аккаунтқа кіріңіз немесе жаңасын ашыңыз. Деректер құпиясөзбен қорғалып, серверде сақталады.';
      else if (kind === 'logged') authStatus.textContent = language === 'ru' ? 'Вы вошли. Ваши записи доступны в личном кабинете.' : 'Аккаунтқа кірдіңіз. Жазбаларыңыз жеке кабинетте көрінеді.';
      else if (kind === 'error') authStatus.textContent = language === 'ru' ? (toRussian.get(error) || 'Не удалось выполнить запрос. Проверьте сервер и попробуйте снова.') : error;
      authStatus.classList.toggle('is-error', kind === 'error');
    };
    const setAuthMode = (mode) => {
      const isRegister = mode === 'register';
      loginForm.hidden = isRegister;
      registerForm.hidden = !isRegister;
      tabs.forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.authMode === mode)));
    };
    tabs.forEach((tab) => tab.addEventListener('click', () => setAuthMode(tab.dataset.authMode)));
    const parseAuthResponse = async (response) => {
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        const error = new Error(body.error || 'Серверге қосылмады. Docker PHP/MySQL қызметін іске қосыңыз.');
        error.status = response.status;
        throw error;
      }
      return body;
    };
    const requestCsrf = async () => {
      const response = await fetch('auth.php?action=csrf', { credentials: 'same-origin', cache: 'no-store' });
      const body = await parseAuthResponse(response);
      csrfToken = body.csrfToken || '';
      if (!csrfToken) throw new Error('Серверден қорғаныс токені келмеді.');
    };
    const postAuth = async (action, values = {}) => {
      if (!csrfToken) await requestCsrf();
      const response = await fetch('auth.php?action=' + encodeURIComponent(action), {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken }, body: JSON.stringify(values)
      });
      return parseAuthResponse(response);
    };
    const renderAuthUser = (user) => {
      const isLoggedIn = Boolean(user);
      loginForm.hidden = isLoggedIn;
      registerForm.hidden = true;
      signedIn.hidden = !isLoggedIn;
      tabs.forEach((tab) => { tab.hidden = isLoggedIn; });
      accountSection.hidden = !isLoggedIn;
      if (isLoggedIn) {
        document.getElementById('authUserName').textContent = user.name;
        document.getElementById('authUserEmail').textContent = user.email;
        setAuthStatus('logged');
      }
    };
    const submission = async (form, action, values) => {
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      try {
        const result = await postAuth(action, values);
        csrfToken = result.csrfToken || csrfToken;
        setAuthStatus('logged');
        location.reload();
      } catch (error) {
        if (error.status === 404 || error.status === 405 || !error.status) setAuthStatus('server');
        else setAuthStatus('error', error.message);
      } finally { button.disabled = false; }
    };
    loginForm.addEventListener('submit', (event) => {
      event.preventDefault();
      submission(loginForm, 'login', Object.fromEntries(new FormData(loginForm)));
    });
    registerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(registerForm));
      if (values.password !== values.password_confirm) {
        setAuthStatus('error', language === 'ru' ? 'Пароли не совпадают.' : 'Құпиясөздер бірдей емес.');
        return;
      }
      delete values.password_confirm;
      submission(registerForm, 'register', values);
    });
    logoutButton.addEventListener('click', async () => {
      try {
        await postAuth('logout');
        location.reload();
      } catch (error) { setAuthStatus('error', error.message); }
    });
    window.addEventListener('medcare-language-change', () => setAuthStatus(statusKind, statusError));
    (async () => {
      try {
        await requestCsrf();
        const response = await fetch('auth.php?action=me', { credentials: 'same-origin', cache: 'no-store' });
        if (response.ok) {
          const body = await parseAuthResponse(response);
          renderAuthUser(body.user);
        } else if (response.status === 401) {
          renderAuthUser(null); setAuthStatus('ready');
        } else {
          renderAuthUser(null); setAuthStatus('server');
        }
      } catch (_) {
        renderAuthUser(null); setAuthStatus('server');
      }
    })();
  }
})();
