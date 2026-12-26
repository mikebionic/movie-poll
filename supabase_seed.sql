-- ============================================================================
-- CinemaPoll — Complete Idempotent Database Seed (PostgreSQL / Supabase)
-- Seeds: 4 criteria, 19 categories, 184 curated movies/series, 5 collections.
-- Keeps profiles, ratings, and watched completely clean (no demo users).
-- Safe to run multiple times in Supabase SQL Editor.
-- ============================================================================

begin;

-- 1. Rating criteria (Bayesian SmartScore weights)
insert into public.criteria (name, weight, position) values
  ('Story & Plot', 35, 0),
  ('Atmosphere & Visuals', 25, 1),
  ('Acting & Cast', 20, 2),
  ('Impact & Rewatch', 20, 3)
on conflict (name) do update set weight = excluded.weight, position = excluded.position;

-- 2. Categories (19 curated categories)
insert into public.categories (name, color) values
  ('Top Rated', '#FF9F0A'),
  ('Sci-Fi & Mind-Bending', '#5AC8FA'),
  ('Tarantino', '#FF453A'),
  ('Kubrick', '#FFD60A'),
  ('Jim Jarmusch', '#30D158'),
  ('DiCaprio', '#0A84FF'),
  ('IT & Tech', '#64D2FF'),
  ('Animation & Disney', '#FF6482'),
  ('Cannes & Arthouse', '#D4AF37'),
  ('Oscar Winners', '#FFCC00'),
  ('Best Acting', '#BF5AF2'),
  ('Rare & Cult', '#AC8E68'),
  ('Thriller & Crime', '#FF375F'),
  ('Romance & Drama', '#FF6482'),
  ('Comedy', '#32D74B'),
  ('Jim Carrey', '#FFD60A'),
  ('Classics', '#5E5CE6'),
  ('Black Mirror', '#8E8E93'),
  ('Nostalgia', '#64D2FF')
on conflict (name) do update set color = excluded.color;

-- 3. Movies & Series (184 English-first titles with RU translations, IMDb ratings & posters)
do $$
declare
  cat_map jsonb;
  mov_map jsonb;
begin
  select coalesce(jsonb_object_agg(name, id::text), '{}'::jsonb) into cat_map from public.categories;

  if not exists (select 1 from public.movies where lower(title) = lower('Inception')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Inception', 'Начало', 'Inception', 2010, null, 'Christopher Nolan', '8.8/10', 'IMDb', 'tt1375666', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_QL75_UX380_CR0,0,380,562_.jpg', 'Inception is a 2010 science fiction heist film written and directed by Christopher Nolan, who also produced it with his wife Emma Thomas. The film stars Leonardo DiCaprio as a professional thief who steals information by infiltrating his targets'' subconscious.', 'Кобб — талантливый вор, лучший в опасном искусстве извлечения секретов из глубин подсознания во время сна. Новое задание требует обратного: внедрить идею.', 'https://www.imdb.com/title/tt1375666/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'DiCaprio')::uuid, (cat_map ->> 'Oscar Winners')::uuid], 0
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Interstellar')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Interstellar', 'Интерстеллар', 'Interstellar', 2014, null, 'Christopher Nolan', '8.7/10', 'IMDb', 'tt0816692', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_QL75_UX380_CR0,0,380,562_.jpg', 'Interstellar is a 2014 epic science fiction drama film science fiction drama film directed by Christopher Nolan, who co-wrote the screenplay with his brother, Jonathan Nolan.', 'Когда засуха приводит человечество к продовольственному кризису, группа исследователей отправляется сквозь червоточину на поиски нового дома среди звёзд.', 'https://www.imdb.com/title/tt0816692/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Top Rated')::uuid], 1
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Dark Knight')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Dark Knight', 'Тёмный рыцарь', 'The Dark Knight', 2008, null, 'Christopher Nolan', '9.1/10', 'IMDb', 'tt0468569', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_QL75_UX380_CR0,0,380,562_.jpg', 'The Dark Knight is a 2008 superhero film directed by Christopher Nolan, who co-wrote the screenplay with his brother Jonathan. Based on the DC Comics superhero Batman, it is the sequel to Batman Begins (2005), and the second installment in The Dark Knight trilogy.', 'Бэтмен поднимает ставки в войне с криминалом Готэма, но город погружает в хаос гениальный анархист по прозвищу Джокер.', 'https://www.imdb.com/title/tt0468569/', 'movie', 'Heath Ledger Oscar Winner', array[(cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid], 2
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Arrival')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Arrival', 'Прибытие', 'Arrival', 2016, null, 'Denis Villeneuve', '7.9/10', 'IMDb', 'tt2543164', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTExMzU0ODcxNDheQTJeQWpwZ15BbWU4MDE1OTI4MzAy._V1_QL75_UX380_CR0,16,380,562_.jpg', 'Arrival is a 2016 American science fiction drama film directed by Denis Villeneuve and written by Eric Heisserer, based on the 1998 novella "Story of Your Life" by Ted Chiang.', 'После появления двенадцати инопланетных кораблей лингвист Луиза Бэнкс пытается расшифровать их язык — и открывает иное восприятие времени.', 'https://www.imdb.com/title/tt2543164/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 3
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Blade Runner 2049')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Blade Runner 2049', 'Бегущий по лезвию 2049', 'Blade Runner 2049', 2017, null, 'Denis Villeneuve', '8.0/10', 'IMDb', 'tt1856101', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNzA1Njg4NzYxOV5BMl5BanBnXkFtZTgwODk5NjU3MzI@._V1_QL75_UX380_CR0,0,380,562_.jpg', 'Blade Runner 2049 is a 2017 American science fiction-thriller film directed by Denis Villeneuve from a screenplay by Hampton Fancher and Michael Green, based on a story by Fancher.', 'Офицер полиции Кей раскрывает давно похороненную тайну, способную разрушить остатки общества, и отправляется на поиски Рика Декарда.', 'https://www.imdb.com/title/tt1856101/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 4
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Matrix')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Matrix', 'Матрица (первые три части)', 'The Matrix Trilogy', 1999, null, 'Lana & Lilly Wachowski', '8.7/10', 'IMDb', 'tt0133093', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BN2NmN2VhMTQtMDNiOS00NDlhLTliMjgtODE2ZTY0ODQyNDRhXkEyXkFqcGc@._V1_QL75_UX380_CR0,4,380,562_.jpg', 'The Matrix is a 1999 science fiction action film written and directed by the Wachowskis. The first installment in the Matrix film series, it stars Keanu Reeves, Laurence Fishburne, Carrie-Anne Moss, Hugo Weaving, and Joe Pantoliano.', 'Хакер Нео узнаёт, что привычный мир — компьютерная симуляция, созданная машинами, и присоединяется к сопротивлению.', 'https://www.imdb.com/title/tt0133093/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Nostalgia')::uuid, (cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Oscar Winners')::uuid], 5
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Eyes Wide Shut')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Eyes Wide Shut', 'С широко закрытыми глазами', 'Eyes Wide Shut', 1999, null, 'Stanley Kubrick', '7.5/10', 'IMDb', 'tt0120663', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZTQ0MmM5MDAtYmYyZS00MzlmLTlhZTAtZDJlZWY5ZTZkZjZmXkEyXkFqcGc@._V1_QL75_UY562_CR0,0,380,562_.jpg', 'Eyes Wide Shut is a 1999 erotic psychological mystery thriller film directed, produced, and co-written by Stanley Kubrick, and starring Tom Cruise and Nicole Kidman. The plot centers on a Manhattan doctor who is shocked when his wife reveals that she contemplated cheating on him.', 'Последний фильм Стэнли Кубрика: гипнотическая ночная одиссея врача по Нью-Йорку после неожиданного признания жены.', 'https://www.imdb.com/title/tt0120663/', 'movie', null, array[(cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Kubrick')::uuid], 6
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Kill Bill: Vol. 1')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Kill Bill: Vol. 1', 'Убить Билла', 'Kill Bill: Vol. 1', 2003, null, 'Quentin Tarantino', '8.2/10', 'IMDb', 'tt0266697', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZmMyYzJlZmYtY2I3NC00NjAyLTkyZWItZjdjZDI1YTYyYTEwXkEyXkFqcGc@._V1_QL75_UX380_CR0,4,380,562_.jpg', 'Kill Bill: Volume 1 is a 2003 American martial arts film written and directed by Quentin Tarantino. It stars Uma Thurman as the Bride, a mercenary who swears revenge on a group of assassins and their leader, Bill, after they try to kill her and her unborn child.', 'Придя в себя после четырёхлетней комы, бывшая наёмница по прозвищу Невеста составляет список мести отряду «Смертоносные гадюки».', 'https://www.imdb.com/title/tt0266697/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Tarantino')::uuid], 7
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Tenet')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Tenet', 'Довод (Тенет)', 'Tenet', 2020, null, 'Christopher Nolan', '7.3/10', 'IMDb', 'tt6723592', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNTIzNDIxMzktMzlkMi00MmUyLWFmMjQtZDgwMjBmOGJmNTI3XkEyXkFqcGc@._V1_QL75_UX380_CR0,0,380,562_.jpg', 'Tenet is a 2020 science fiction spy film written and directed by Christopher Nolan, who also produced it with his wife, Emma Thomas. It stars John David Washington, Robert Pattinson, Elizabeth Debicki, Dimple Kapadia, Michael Caine, and Kenneth Branagh.', 'Секретный агент осваивает технологию инверсии времени, чтобы предотвратить катастрофу, угрожающую всему человечеству.', 'https://www.imdb.com/title/tt6723592/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 8
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Prestige')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Prestige', 'Престиж', 'The Prestige', 2006, null, 'Christopher Nolan', '8.5/10', 'IMDb', 'tt0482571', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BM2Y0YmM5MWYtZTYzNi00ZjU5LTlmOGYtZDQ4ODQyMjAzNjQ2XkEyXkFqcGc@._V1_QL75_UX380_CR0,2,380,562_.jpg', 'The Prestige is a 2006 thriller film directed by Christopher Nolan, who co-wrote the screenplay with his brother Jonathan Nolan, based on the 1995 novel by Christopher Priest.', 'Два иллюзиониста в Лондоне конца XIX века вступают в одержимое соперничество ради создания идеального фокуса.', 'https://www.imdb.com/title/tt0482571/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Classics')::uuid], 9
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Dune')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Dune', 'Дюна', 'Dune', 2021, null, 'Denis Villeneuve', '8.0/10', 'IMDb', 'tt1160419', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNWIyNmU5MGYtZDZmNi00ZjAwLWJlYjgtZTc0ZGIxMDE4ZGYwXkEyXkFqcGc@._V1_QL75_UY562_CR1,0,380,562_.jpg', 'Dune is a 2021 American epic space opera film co-produced and directed by Denis Villeneuve, who co-wrote the screenplay with Jon Spaihts and Eric Roth. It is the first of a two-part adaptation of the 1965 novel by Frank Herbert and the first installment in Villeneuve''s Dune film trilogy.', 'Наследник благородного дома Атрейдесов отправляется на самую опасную пустынную планету Вселенной — Арракис.', 'https://www.imdb.com/title/tt1160419/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Top Rated')::uuid], 10
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Children of Men')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Children of Men', 'Дитя человеческое', 'Children of Men', 2006, null, 'Alfonso Cuarón', '7.9/10', 'IMDb', 'tt0206634', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMDNkNmNiYzYtYWY0YS00NWEwLTgwMWUtYjM0M2E4Nzk3MzhmXkEyXkFqcGc@._V1_QL75_UY562_CR0,0,380,562_.jpg', 'Children of Men is a 2006 dystopian action thriller film directed and co-written by Alfonso Cuarón. The screenplay, based on P. D. James'' 1992 novel The Children of Men, was credited to five writers, with Clive Owen making additional, uncredited contributions.', '2027 год. Человечество поразило глобальное бесплодие, но бывший активист должен тайно вывезти к морю единственную беременную девушку.', 'https://www.imdb.com/title/tt0206634/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 11
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Fifth Element')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Fifth Element', 'Пятый элемент', 'The Fifth Element', 1997, null, 'Luc Besson', '7.6/10', 'IMDb', 'tt0119116', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BODU4ZTE5MWYtNmY2MC00NDkyLTk0NDgtNTk5YjgzMzc4NmQwXkEyXkFqcGc@._V1_QL75_UY562_CR6,0,380,562_.jpg', 'The Fifth Element is a 1997 English-language French science fiction-action film conceived and directed by Luc Besson, and written by Besson and Robert Mark Kamen. It stars Bruce Willis, Gary Oldman, Ian Holm, Chris Tucker, and Milla Jovovich.', 'В XXIII веке нью-йоркский таксист Корбен Даллас случайно становится спасителем загадочной девушки, от которой зависит судьба Вселенной.', 'https://www.imdb.com/title/tt0119116/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Nostalgia')::uuid], 12
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('A Clockwork Orange')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'A Clockwork Orange', 'Заводной апельсин', 'A Clockwork Orange', 1971, null, 'Stanley Kubrick', '8.2/10', 'IMDb', 'tt0066921', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTY3MjM1Mzc4N15BMl5BanBnXkFtZTgwODM0NzAxMDE@._V1_QL75_UX380_CR0,0,380,562_.jpg', 'A Clockwork Orange is a 1971 dystopian crime film written, produced, and directed by Stanley Kubrick. It is based on Anthony Burgess''s 1962 novel.', 'Культовая антиутопия Кубрика о свободе воли, насилии и экспериментальном государственном перевоспитании.', 'https://www.imdb.com/title/tt0066921/', 'movie', null, array[(cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Kubrick')::uuid, (cat_map ->> 'Best Acting')::uuid], 13
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Minority Report')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Minority Report', 'Особое мнение', 'Minority Report', 2002, null, 'Steven Spielberg', '7.6/10', 'IMDb', 'tt0181689', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYTdmNzM3YzItZTRkYS00MTY5LTg4ZmItNjFmNTk2N2Q2NmNlXkEyXkFqcGc@._V1_QL75_UX380_CR0,4,380,562_.jpg', 'Minority Report is a 2002 American film directed by Steven Spielberg and written by Scott Frank and Jon Cohen. It stars Tom Cruise, Colin Farrell, Samantha Morton and Max von Sydow. Loosely based on Philip K.', 'Отдел профилактики преступлений арестовывает убийц ещё до совершения злодеяния — пока система не предсказывает преступление самого шефа отдела.', 'https://www.imdb.com/title/tt0181689/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 14
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Ghost in the Shell')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Ghost in the Shell', 'Призрак в доспехах', 'Ghost in the Shell', 2017, null, 'Rupert Sanders', '6.3/10', 'IMDb', 'tt1219827', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNzBkNjdjZTctNjdhOS00NmIyLTlkNjQtY2EwNGMwYmZjNTIxXkEyXkFqcGc@._V1_QL75_UX380_CR0,0,380,562_.jpg', 'Ghost in the Shell is a 2017 cyberpunk action thriller film directed by Rupert Sanders and written by Jamie Moss, William Wheeler, and Ehren Kruger.', 'Киборг-оперативник Майор возглавляет элитный 9-й отдел в борьбе с кибертерроризмом и пытается узнать правду о своём прошлом.', 'https://www.imdb.com/title/tt1219827/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid], 15
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Shining')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Shining', 'Сияние', 'The Shining', 1980, 146, 'Stanley Kubrick', '8.4/10', 'IMDb', 'tt0081505', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNmM5ZThhY2ItOGRjOS00NzZiLWEwYTItNDgyMjFkOTgxMmRiXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Shining is a 1980 psychological horror film produced and directed by Stanley Kubrick and co-written with novelist Diane Johnson. It is based on Stephen King''s 1977 novel and stars Jack Nicholson, Shelley Duvall, Danny Lloyd and Scatman Crothers.', '«Сия́ние» — фильм ужасов режиссёра, сценариста и продюсера Стэнли Кубрика, снятый в 1980 году по мотивам одноимённого романа Стивена Кинга. Главные роли исполнили Джек Николсон, Шелли Дюваль, Дэнни Ллойд и Скэтмэн Крозерс.', 'https://www.imdb.com/title/tt0081505/', 'movie', null, array[(cat_map ->> 'Kubrick')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid], 16
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('2001: A Space Odyssey')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      '2001: A Space Odyssey', 'Космическая одиссея 2001 года', '2001: A Space Odyssey', 1968, 149, 'Stanley Kubrick', '8.3/10', 'IMDb', 'tt0062622', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNjU0NDFkMTQtZWY5OS00MmZhLTg3Y2QtZmJhMzMzMWYyYjc2XkEyXkFqcGc@._V1_QL75_UX420_.jpg', '2001: A Space Odyssey is a 1968 epic science fiction film produced and directed by Stanley Kubrick, who co-wrote the screenplay with Arthur C. Clarke. Its plot was inspired by several short stories optioned from Clarke, primarily "The Sentinel" (1951) and "Encounter in the Dawn" (1953).', '«Космическая одиссея 2001 года» — культовый научно-фантастический фильм Стэнли Кубрика 1968 года, ставший вехой в развитии кинофантастики и мирового кинематографа в целом.', 'https://www.imdb.com/title/tt0062622/', 'movie', null, array[(cat_map ->> 'Kubrick')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Top Rated')::uuid], 17
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Pulp Fiction')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Pulp Fiction', 'Криминальное чтиво', 'Pulp Fiction', 1994, 154, 'Quentin Tarantino', '8.8/10', 'IMDb', 'tt0110912', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYTViYTE3ZGQtNDBlMC00ZTAyLTkyODMtZGRiZDg0MjA2YThkXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Pulp Fiction is a 1994 American crime film written and directed by Quentin Tarantino from a story he conceived with Roger Avary. It tells four intertwining tales of crime and violence in Los Angeles. The film stars John Travolta, Samuel L. Jackson, Bruce Willis, Tim Roth, Ving Rhames, and Uma Thurman.', '«Кримина́льное чти́во» — культовый американский художественный фильм режиссёра Квентина Тарантино, вышедший в 1994 году. Сюжет фильма построен нелинейно, как и в большинстве других работ Тарантино. Этот приём стал чрезвычайно популярен, вызвав множество подражаний во второй половине 1990-х годов.', 'https://www.imdb.com/title/tt0110912/', 'movie', 'Palme d''Or · Oscar Best Screenplay', array[(cat_map ->> 'Tarantino')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid], 18
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Inglourious Basterds')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Inglourious Basterds', 'Бесславные ублюдки', 'Inglourious Basterds', 2009, 153, 'Quentin Tarantino', '8.4/10', 'IMDb', 'tt0361748', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BODZhMWJlNjYtNDExNC00MTIzLTllM2ItOGQ2NGVjNDQ3MzkzXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Inglourious Basterds is a 2009 black comedy film written and directed by Quentin Tarantino. It stars an ensemble cast including Brad Pitt, Christoph Waltz, Michael Fassbender, Eli Roth, Diane Kruger, Daniel Brühl, Til Schweiger, and Mélanie Laurent.', '«Бессла́вные ублю́дки» — фильм, снятый режиссёром Квентином Тарантино по собственному сценарию. Съёмки фильма начались осенью 2008 года во Франции и Германии, премьера состоялась на Каннском кинофестивале в 2009 году.', 'https://www.imdb.com/title/tt0361748/', 'movie', 'Christoph Waltz Oscar Winner', array[(cat_map ->> 'Tarantino')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Top Rated')::uuid], 19
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Paterson')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Paterson', 'Патерсон', 'Paterson', 2016, 118, 'Jim Jarmusch', '7.3/10', 'IMDb', 'tt5247022', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTUzODA4Nzk0OF5BMl5BanBnXkFtZTgwNzE1MDIwMDI@._V1_QL75_UX420_.jpg', 'Paterson is a 2016 drama film written and directed by Jim Jarmusch. The film stars Adam Driver as a bus driver and poet named Paterson, and Golshifteh Farahani as his wife, who dreams of being a country music star and opening a cupcake business as the two live out their day to day life in Paterson, New…', '«Патерсон» — американский драматический фильм, снятый Джимом Джармушем по собственному сценарию. В фильме показана неделя из жизни Патерсона — поэта, работающего водителем автобуса в городе Патерсон. Каждый день Патерсона похож на предыдущий, но ему удаётся создавать поэзию из повседневности.', 'https://www.imdb.com/title/tt5247022/', 'movie', 'Cannes Competition · Adam Driver', array[(cat_map ->> 'Jim Jarmusch')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Romance & Drama')::uuid], 20
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Fight Club')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Fight Club', 'Бойцовский клуб', 'Fight Club', 1999, 139, 'David Fincher', '8.8/10', 'IMDb', 'tt0137523', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BOTgyOGQ1NDItNGU3Ny00MjU3LTg2YWEtNmEyYjBiMjI1Y2M5XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Fight Club is a 1999 American film directed by David Fincher and starring Brad Pitt, Edward Norton, and Helena Bonham Carter. It is based on the 1996 novel Fight Club by Chuck Palahniuk. Norton plays the unnamed narrator, who is discontented with his white-collar job.', '«Бойцо́вский клуб» — американский психологический триллер 1999 года режиссёра Дэвида Финчера по мотивам одноимённого романа Чака Паланика, вышедшего тремя годами ранее. Главные роли исполнили Эдвард Нортон, Брэд Питт и Хелена Бонем Картер.', 'https://www.imdb.com/title/tt0137523/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Classics')::uuid], 21
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Memento')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Memento', 'Помни', 'Memento', 2000, 113, 'Christopher Nolan', '8.4/10', 'IMDb', 'tt0209144', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMGQ3Y2Q4NjktN2E4Ny00Y2Q2LTliZDUtZTNiNjRhY2I0NGIyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Memento is a 2000 American neo-noir psychological thriller film written and directed by Christopher Nolan, based on the 2001 short story "Memento Mori" by his brother, Jonathan Nolan.', '«По́мни», также «Меме́нто» — американский неонуарный психологический триллер режиссёра Кристофера Нолана, снятый им по собственному сценарию на основе рассказа «Memento Mori» его брата Джонатана. Главную роль исполнил Гай Пирс.', 'https://www.imdb.com/title/tt0209144/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Top Rated')::uuid], 22
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Requiem for a Dream')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Requiem for a Dream', 'Реквием по мечте', 'Requiem for a Dream', 2000, 102, 'Darren Aronofsky', '8.3/10', 'IMDb', 'tt0180093', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BN2ZlMjIzZjctYzA2My00ZWYyLWI4ZjctMGI2NWYyNzFiZjAwXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Requiem for a Dream is a 2000 American psychological drama film directed by Darren Aronofsky and written by Aronofsky and Hubert Selby Jr., based on Selby''s 1978 novel. It stars Ellen Burstyn, Jared Leto, Jennifer Connelly, Christopher McDonald and Marlon Wayans.', '«Ре́квием по мечте́» — американский психологический драматический фильм режиссёра и сценариста Даррена Аронофски по одноимённому роману Хьюберта Селби-младшего. Главные роли исполнили Эллен Бёрстин, Джаред Лето, Дженнифер Коннелли и Марлон Уайанс.', 'https://www.imdb.com/title/tt0180093/', 'movie', 'Ellen Burstyn Oscar Nom · Cult Masterpiece', array[(cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid], 23
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Social Network')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Social Network', 'Социальная сеть', 'The Social Network', 2010, 120, 'David Fincher', '7.8/10', 'IMDb', 'tt1285016', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjlkNTE5ZTUtNGEwNy00MGVhLThmZjMtZjU1NDE5Zjk1NDZkXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Social Network is a 2010 American biographical drama film directed by David Fincher and written by Aaron Sorkin. Based on the 2009 book The Accidental Billionaires by Ben Mezrich, the film portrays the founding of the social networking website Facebook.', '«Социа́льная сеть» — американская биографическая драма 2010 года, восьмой полнометражный фильм режиссёра Дэвида Финчера и сценариста Аарона Соркина, основанный на книге Бена Мезрича «Миллиардеры поневоле: как создавался Facebook, история о сексе, деньгах, гениальности и предательстве» 2009 года.', 'https://www.imdb.com/title/tt1285016/', 'movie', null, array[(cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Top Rated')::uuid], 24
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Mr. Robot')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Mr. Robot', 'Мистер Робот', 'Mr. Robot', 2015, 49, 'Sam Esmail', '8.5/10', 'IMDb', 'tt4158110', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BOTg4NTBiZDAtZTc0YS00NzZlLTg4Y2ItNGQ3M2ZlMDM5MWQzXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Mr. Robot is an American psychological techno-thriller television series created by Sam Esmail for USA Network. It stars Rami Malek as Elliot Alderson, a cybersecurity engineer and hacker with social anxiety disorder, clinical depression, and dissociative identity disorder.', '«Ми́стер Ро́бот» — американский телесериал в жанре психологического триллера, созданный Сэмом Эсмейлом, и транслировавшийся на телеканале USA Network с 24 июня 2015 по 22 декабря 2019 года.', 'https://www.imdb.com/title/tt4158110/', 'series', null, array[(cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Top Rated')::uuid], 25
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Severance')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Severance', 'Разделение', 'Severance', 2022, 50, 'Dan Erickson & Ben Stiller', '8.6/10', 'IMDb', 'tt11280740', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZDI5YzJhODQtMzQyNy00YWNmLWIxMjUtNDBjNjA5YWRjMzExXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Severance is an American science fiction psychological thriller television series created by Dan Erickson, and executive produced and primarily directed by Ben Stiller.', 'Разделение — американский драматический телесериал, созданный Ричардом Лагравенезе и Тони Голдуином, премьера которого состоялась на канале WE tv в июле 2014 года. В центре сюжета находится социальный работник Кристин Роуз и окружной прокурор Адам Пейдж, которые сталкиваются взглядами на правовую систему.', 'https://www.imdb.com/title/tt11280740/', 'series', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Top Rated')::uuid], 26
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Spider-Man: Into the Spider-Verse')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Spider-Man: Into the Spider-Verse', 'Человек-паук: Через вселенные', 'Spider-Man: Into the Spider-Verse', 2018, 117, 'Bob Persichetti, Peter Ramsey & Rodney Rothman', '8.4/10', 'IMDb', 'tt4633694', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjMwNDkxMTgzOF5BMl5BanBnXkFtZTgwNTkwNTQ3NjM@._V1_QL75_UX420_.jpg', 'Spider-Man: Into the Spider-Verse is a 2018 American animated superhero film based on the Marvel Comics character Spider-Man. Directed by Bob Persichetti, Peter Ramsey and Rodney Rothman from a screenplay by Phil Lord and Rothman, it is the first animated film in the Spider-Man franchise.', '«Челове́к-пау́к: Че́рез вселе́нные» — американский компьютерный анимационный супергеройский фильм 2018 года, основанный на комиксах издательства Marvel Comics о Человеке-пауке.', 'https://www.imdb.com/title/tt4633694/', 'movie', null, array[(cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Top Rated')::uuid], 27
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Spirited Away')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Spirited Away', 'Унесённые призраками', 'Spirited Away', 2001, 125, 'Hayao Miyazaki', '8.6/10', 'IMDb', 'tt0245429', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNTEyNmEwOWUtYzkyOC00ZTQ4LTllZmUtMjk0Y2YwOGUzYjRiXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Spirited Away is a 2001 Japanese animated fantasy film written and directed by Hayao Miyazaki. It was produced by Toshio Suzuki, animated by Studio Ghibli, and distributed by Toho.', '«Унесённые при́зраками» (яп. 千と千尋の神隠し Сэн то Тихиро но камикакуси, «Сэн и похищенная ками Тихиро») — полнометражный аниме-фильм режиссёра Хаяо Миядзаки, снятый на студии «Гибли» в 2001 году. Премьера фильма в Японии состоялась 20 июля 2001 года, а в России 31 декабря 2002 года.', 'https://www.imdb.com/title/tt0245429/', 'movie', null, array[(cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Classics')::uuid], 28
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('WALL·E')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'WALL·E', 'ВАЛЛ·И', 'WALL·E', 2008, 98, 'Andrew Stanton', '8.4/10', 'IMDb', 'tt0910970', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjExMTg5OTU0NF5BMl5BanBnXkFtZTcwMjMxMzMzMw@@._V1_QL75_UX420_.jpg', 'WALL-E is a 2008 American animated science fiction film directed by Andrew Stanton, who co-wrote the screenplay with Jim Reardon, based on a story by Stanton and Pete Docter.', '', 'https://www.imdb.com/title/tt0910970/', 'movie', null, array[(cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Top Rated')::uuid], 29
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Parasite')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Parasite', 'Паразиты', 'Parasite', 2019, 132, 'Bong Joon-ho', '8.5/10', 'IMDb', 'tt6751668', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYjk1Y2U4MjQtY2ZiNS00OWQyLWI3MmYtZWUwNmRjYWRiNWNhXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Parasite is a 2019 South Korean black comedy thriller film directed by Bong Joon Ho, who co-wrote the screenplay with Han Jin-won. It stars Song Kang-ho, Lee Sun-kyun, Cho Yeo-jeong, Choi Woo-shik, Park So-dam, Jang Hye-jin, Park Myung-hoon, and Lee Jung-eun.', '«Парази́ты» — южнокорейский многожанровый фильм 2019 года режиссёра и сценариста Пон Чжун Хо. Сюжет повествует о семье безработных бедных приспособленцев, которые готовы пойти на все, чтобы выбраться из трущоб. В ролях Сон Кан Хо, Ли Сон Гюн, Чо Ёджон, Пак Со Дам, Пак Со Джун, Чхве У Сик.', 'https://www.imdb.com/title/tt6751668/', 'movie', 'Palme d''Or + Best Picture Oscar', array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Top Rated')::uuid], 30
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('There Will Be Blood')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'There Will Be Blood', 'Нефть', 'There Will Be Blood', 2007, 158, 'Paul Thomas Anderson', '8.2/10', 'IMDb', 'tt0469494', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjAxODQ4MDU5NV5BMl5BanBnXkFtZTcwMDU4MjU1MQ@@._V1_QL75_UX420_.jpg', 'There Will Be Blood is a 2007 American epic period drama film co-produced, written and directed by Paul Thomas Anderson, loosely based on the 1927 novel Oil! by Upton Sinclair. It stars Daniel Day-Lewis, Paul Dano, Kevin J. O''Connor, Ciarán Hinds, and Dillon Freasier.', '«Нефть» — американский эпический драматический фильм 2007 года режиссёра, сценариста и продюсера Пола Томаса Андерсона. Картина является вольной экранизацией романа классика американской литературы Эптона Синклера «Нефть!» 1927 года и повествует о жизни предпринимателя-нефтяника Дэниела Плэйнвью.', 'https://www.imdb.com/title/tt0469494/', 'movie', 'Daniel Day-Lewis Best Actor Oscar', array[(cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid], 31
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Anatomy of a Fall')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Anatomy of a Fall', 'Анатомия падения', 'Anatomy of a Fall', 2023, 151, 'Justine Triet', '7.6/10', 'IMDb', 'tt17009710', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYTk3MjFkZmQtMThiYi00N2JhLTk2YzItZTE5ZGUxZTIyZDVkXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'A woman is suspected of her husband''s murder after his mysterious fall at their remote Alpine chalet, and their blind son faces a moral dilemma as the main witness.', 'Писательницу подозревают в гибели мужа после падения из окна уединённого альпийского шале, а их незрячий сын становится главным свидетелем в суде.', 'https://www.imdb.com/title/tt17009710/', 'movie', 'Palme d''Or · Oscar Best Screenplay', array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 32
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('No Country for Old Men')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'No Country for Old Men', 'Старикам тут не место', 'No Country for Old Men', 2007, 122, 'Joel & Ethan Coen', '8.2/10', 'IMDb', 'tt0477348', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjA5Njk3MjM4OV5BMl5BanBnXkFtZTcwMTc5MTE1MQ@@._V1_QL75_UX420_.jpg', 'No Country for Old Men is a 2007 American neo-Western crime thriller film written, directed, produced, and edited by Joel and Ethan Coen, based on Cormac McCarthy''s 2005 novel. Starring Tommy Lee Jones, Javier Bardem, and Josh Brolin, the film is set in the desert landscape of 1980 West Texas, United States.', '«Старика́м тут не ме́сто» — драматический триллер братьев Коэнов 2007 года по одноимённому роману Кормака Маккарти. Главные роли исполняют Томми Ли Джонс, Хавьер Бардем и Джош Бролин.', 'https://www.imdb.com/title/tt0477348/', 'movie', '4 Oscars · Javier Bardem', array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Top Rated')::uuid], 33
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Dune: Part Two')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Dune: Part Two', 'Дюна: Часть вторая', 'Dune: Part Two', 2024, 166, 'Denis Villeneuve', '8.4/10', 'IMDb', 'tt15239678', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNTc0YmQxMjEtODI5MC00NjFiLTlkMWUtOGQ5NjFmYWUyZGJhXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Dune: Part Two is a 2024 American epic space opera film directed by Denis Villeneuve, from a screenplay he wrote with Jon Spaihts.', '', 'https://www.imdb.com/title/tt15239678/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Top Rated')::uuid], 34
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Oppenheimer')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Oppenheimer', 'Оппенгеймер', 'Oppenheimer', 2023, 180, 'Christopher Nolan', '8.2/10', 'IMDb', 'tt15398776', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BN2JkMDc5MGQtZjg3YS00NmFiLWIyZmQtZTJmNTM5MjVmYTQ4XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The story of theoretical physicist J. Robert Oppenheimer and his pivotal role in leading the Manhattan Project to develop the atomic bomb during World War II.', 'История физика-теоретика Роберта Оппенгеймера, возглавившего Манхэттенский проект по созданию атомной бомбы во время Второй мировой войны.', 'https://www.imdb.com/title/tt15398776/', 'movie', '7 Oscars · Cillian Murphy', array[(cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Top Rated')::uuid], 35
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Reservoir Dogs')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Reservoir Dogs', 'Бешеные псы', 'Reservoir Dogs', 1992, 99, 'Quentin Tarantino', '8.2/10', 'IMDb', 'tt0105236', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMmMzYjg4NDctYWY0Mi00OGViLWIzMTMtYWNlZGY5ZDJmYjk3XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Reservoir Dogs is a 1992 American heist film written and directed by Quentin Tarantino in his feature-length directorial debut.', '«Бе́шеные псы» — независимый американский фильм и полнометражный дебют режиссёра Квентина Тарантино. Сюжет картины завязан на ограблении, после которого преступники собираются в назначенном месте — в заброшенном складе на окраине города — и пытаются выяснить, кто их подставил.', 'https://www.imdb.com/title/tt0105236/', 'movie', null, array[(cat_map ->> 'Tarantino')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Classics')::uuid], 36
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Once Upon a Time in Hollywood')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Once Upon a Time in Hollywood', 'Однажды в... Голливуде', 'Once Upon a Time in Hollywood', 2019, 161, 'Quentin Tarantino', '7.6/10', 'IMDb', 'tt7131622', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMzMzNmViNjYtN2ViNi00NDM3LWFlMmItNDYyMGIzY2EzZjE2XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Once Upon a Time in Hollywood is a 2019 comedy drama film written and directed by Quentin Tarantino, who produced it with David Heyman and Shannon McIntosh.', '«Однажды в… Голливуде» — исторический комедийно-драматический фильм 2019 года сценариста и режиссёра Квентина Тарантино. Спродюсированная Columbia Pictures совместно с Bona Film Group, Heyday Films и Visiona Romantica картина является совместным производством США, Китая и Великобритании.', 'https://www.imdb.com/title/tt7131622/', 'movie', null, array[(cat_map ->> 'Tarantino')::uuid, (cat_map ->> 'DiCaprio')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Comedy')::uuid], 37
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Full Metal Jacket')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Full Metal Jacket', 'Цельнометаллическая оболочка', 'Full Metal Jacket', 1987, 116, 'Stanley Kubrick', '8.2/10', 'IMDb', 'tt0093058', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYWUzNzZkNzUtNDdiYy00Nzk5LTgxMmItNTk0MjRjNjdjNDA0XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Full Metal Jacket is a 1987 war film directed and produced by Stanley Kubrick from a screenplay he co-wrote with Michael Herr and Gustav Hasford. The film is based on Hasford''s 1979 autobiographical novel The Short-Timers. It stars Matthew Modine, R.', '«Цельнометалли́ческая оболо́чка» — фильм Стэнли Кубрика о войне во Вьетнаме. Предпоследняя работа режиссёра. Экранизация романа Густава Хэсфорда «Старики». Фильм получил множество наград и номинаций; в 1988 году номинировался на «Оскар» за лучший адаптированный сценарий.', 'https://www.imdb.com/title/tt0093058/', 'movie', null, array[(cat_map ->> 'Kubrick')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid], 38
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Hateful Eight')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Hateful Eight', 'Омерзительная восьмёрка', 'The Hateful Eight', 2015, 168, 'Quentin Tarantino', '7.8/10', 'IMDb', 'tt3460252', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjA1MTc1NTg5NV5BMl5BanBnXkFtZTgwOTM2MDEzNzE@._V1_QL75_UX420_.jpg', 'The Hateful Eight is a 2015 American Western mystery thriller film written and directed by Quentin Tarantino. It stars Samuel L.', '«Омерзи́тельная восьмёрка» — американский вестерн режиссёра и сценариста Квентина Тарантино. В ролях — ансамбль актёров, во главе которого Сэмюэл Л. Джексон и Курт Рассел. Действие «Омерзительной восьмёрки» происходит вскоре после Гражданской войны в США.', 'https://www.imdb.com/title/tt3460252/', 'movie', null, array[(cat_map ->> 'Tarantino')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Oscar Winners')::uuid], 39
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Revenant')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Revenant', 'Выживший', 'The Revenant', 2015, 156, 'Alejandro G. Iñárritu', '8.0/10', 'IMDb', 'tt1663202', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYTgwNmQzZDctMjNmOS00OTExLTkwM2UtNzJmOTJhODFjOTdlXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Revenant is a 2015 American Western film directed by Alejandro G. Iñárritu. The screenplay by Mark L. Smith and Iñárritu is based in part on Michael Punke''s 2002 novel The Revenant, which describes frontiersman Hugh Glass''s experiences in 1823.', '«Вы́живший» — американский вестерн, боевик-драма 2015 года, шестой полнометражный фильм режиссёра Алехандро Г. Иньярриту. Сценарий Марка Л.', 'https://www.imdb.com/title/tt1663202/', 'movie', 'DiCaprio Best Actor Oscar', array[(cat_map ->> 'DiCaprio')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 40
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Night on Earth')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Night on Earth', 'Ночь на Земле', 'Night on Earth', 1991, 129, 'Jim Jarmusch', '7.6/10', 'IMDb', 'tt0102536', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYmEyYjE0NjgtNTFmMy00ZmY1LTg2MWUtYTU4MjdmYWJmYzMyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Night on Earth is a 1991 comedy-drama anthology film written, produced, and directed by Jim Jarmusch. It is a collection of five vignettes that take place roughly simultaneously on the same night, concerning the temporary bond formed between taxi driver and passenger in five cities: Los Angeles, New York…', '«Ночь на Земле» — кинофильм Джима Джармуша.', 'https://www.imdb.com/title/tt0102536/', 'movie', null, array[(cat_map ->> 'Jim Jarmusch')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Nostalgia')::uuid], 41
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Ghost Dog: The Way of the Samurai')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Ghost Dog: The Way of the Samurai', 'Пёс-призрак: Путь самурая', 'Ghost Dog: The Way of the Samurai', 1999, 116, 'Jim Jarmusch', '7.5/10', 'IMDb', 'tt0165798', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYmIzNWI3MTMtNGY4Zi00YWIwLWEyMmQtZjcxOTdhNTQ0ZTE5XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Ghost Dog: The Way of the Samurai is a 1999 crime drama film produced, written and directed by Jim Jarmusch. It stars Forest Whitaker as the title character, a hitman for the mafia who adheres to the ancient warrior code of the samurai, as outlined in the book of Yamamoto Tsunetomo''s recorded sayings,…', '«Пёс-призрак: путь самурая» — гангстерский фильм режиссёра Джима Джармуша, поставленный им по собственному сценарию. Форест Уитакер играет главного героя, загадочного «Пса-призрака», наемного убийцу, который служит своему хозяину, одному из членов итало-американской мафии.', 'https://www.imdb.com/title/tt0165798/', 'movie', null, array[(cat_map ->> 'Jim Jarmusch')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 42
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Dead Man')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Dead Man', 'Мертвец', 'Dead Man', 1995, 121, 'Jim Jarmusch', '7.5/10', 'IMDb', 'tt0112817', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZjdjN2Q4MzctOWZjMS00ZjZkLTg5OWQtM2NjMTliYmE3MTY1XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Dead Man is a 1995 acid Western film written and directed by Jim Jarmusch. It stars Johnny Depp, Gary Farmer, Billy Bob Thornton, Iggy Pop, Crispin Glover, John Hurt, Michael Wincott, Lance Henriksen, Gabriel Byrne, Mili Avital, and Robert Mitchum in one of his final film performances.', '«Мертве́ц» — фильм независимого американского режиссёра Джима Джармуша (1995), повествующий о мистическом путешествии скромного бухгалтера Уильяма Блейка, ведомого по Дикому Западу к Тихому океану индейцем по имени Никто.', 'https://www.imdb.com/title/tt0112817/', 'movie', null, array[(cat_map ->> 'Jim Jarmusch')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Classics')::uuid], 43
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Coffee and Cigarettes')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Coffee and Cigarettes', 'Кофе и сигареты', 'Coffee and Cigarettes', 2003, 95, 'Jim Jarmusch', '7.0/10', 'IMDb', 'tt0379217', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZGQ2MmE1ZDItOTk0Zi00ZDVlLTg4MzUtYTdlMTQyNmE3OTI2XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Coffee and Cigarettes is a 2003 independent anthology film written and directed by Jim Jarmusch. The film consists of eleven standalone scenes. Themes are often comedic and depressed, and share coffee and cigarettes as a common thread.', '«Ко́фе и сигаре́ты» — сборник из одиннадцати чёрно-белых короткометражных фильмов американского режиссёра Джима Джармуша, снятых им в течение семнадцати лет начиная с 1986 года. Любимые актёры, шоумены и музыканты Джима Джармуша, попивая кофе и покуривая сигареты, ведут забавные беседы друг с другом.', 'https://www.imdb.com/title/tt0379217/', 'movie', null, array[(cat_map ->> 'Jim Jarmusch')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Comedy')::uuid], 44
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Dr. Strangelove')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Dr. Strangelove', 'Доктор Стрейнджлав', 'Dr. Strangelove', 1964, 95, 'Stanley Kubrick', '8.3/10', 'IMDb', 'tt0057012', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjFjYzBlOTktMTI2OS00ZWVhLTgxMDUtNzAwODY2NmI3YTAzXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb is a 1964 political satire black comedy film co-written, produced, and directed by Stanley Kubrick. It is loosely based on the thriller novel Red Alert (1958) by Peter George, who wrote the screenplay with Kubrick and Terry Southern.', '«До́ктор Стре́йнджлав, или Как я переста́л бояться и полюби́л бо́мбу» — кинофильм 1964 года режиссёра Стэнли Кубрика, вышедший в разгар Холодной войны, немногим более года после Карибского кризиса как антимилитаристская сатира на военные программы правительства США того времени и гонку вооружений в целом.', 'https://www.imdb.com/title/tt0057012/', 'movie', null, array[(cat_map ->> 'Kubrick')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 45
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Barry Lyndon')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Barry Lyndon', 'Барри Линдон', 'Barry Lyndon', 1975, 185, 'Stanley Kubrick', '8.1/10', 'IMDb', 'tt0072684', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNmM2MGQ5Y2UtYzA3ZC00ZDJlLTkwNDYtMjBmZGExZDJiN2RlXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Barry Lyndon is a 1975 epic historical drama film written, produced, and directed by Stanley Kubrick, based on the 1844 novel The Luck of Barry Lyndon by William Makepeace Thackeray.', '«Ба́рри Ли́ндон» — кинофильм американо-британского режиссёра Стэнли Кубрика, вышедший на экраны в 1975 году и широко признанный одной из вершин исторического («костюмного») кинематографа.', 'https://www.imdb.com/title/tt0072684/', 'movie', '4 Oscars · Candlelight Cinematography', array[(cat_map ->> 'Kubrick')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Classics')::uuid], 46
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Aviator')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Aviator', 'Авиатор', 'The Aviator', 2004, 170, 'Martin Scorsese', '7.5/10', 'IMDb', 'tt0338751', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYTUyYWJlNDgtOTM5Ny00YTQ3LWFmYTgtZjJiNTNkYjJlMmY4XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Aviator is a 2004 epic biographical drama film directed by Martin Scorsese and written by John Logan. It stars Leonardo DiCaprio as Howard Hughes, Cate Blanchett as Katharine Hepburn, and Kate Beckinsale as Ava Gardner. The supporting cast includes John C. Reilly, Alec Baldwin, Alan Alda and Jude Law.', '«Авиа́тор» — американская эпическая биографическая драма 2004 года, девятнадцатый полнометражный фильм, снятый режиссёром Мартином Скорсезе по сценарию Джона Логана. В главных ролях: Леонардо Ди Каприо в роли Говарда Хьюза, Кейт Бланшетт в роли Кэтрин Хепбёрн и Кейт Бекинсейл в роли Авы Гарднер.', 'https://www.imdb.com/title/tt0338751/', 'movie', null, array[(cat_map ->> 'DiCaprio')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Classics')::uuid], 47
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Donnie Darko')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Donnie Darko', 'Донни Дарко', 'Donnie Darko', 2001, 113, 'Richard Kelly', '8.0/10', 'IMDb', 'tt0246578', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMWE3NTYzZmEtM2U5MS00MDZhLTk2ZTQtZTgzNjg0ZGQ5ZjM0XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Donnie Darko is a 2001 American science fiction thriller film written and directed by Richard Kelly in his directorial debut. It stars Jake Gyllenhaal, Jena Malone, Drew Barrymore, Maggie Gyllenhaal, Mary McDonnell, Katharine Ross, Patrick Swayze and Noah Wyle.', '«До́нни Да́рко» — культовый научно-фантастический фильм 2001 года, дебют 26-летнего американского режиссёра Ричарда Келли, представленный впервые в январе 2001 года на фестивале Sundance.', 'https://www.imdb.com/title/tt0246578/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Nostalgia')::uuid], 48
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Blood Diamond')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Blood Diamond', 'Кровавый алмаз', 'Blood Diamond', 2006, 143, 'Edward Zwick', '8.0/10', 'IMDb', 'tt0450259', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BOGYzOGI0YTUtNTAwYy00M2JhLTgyODEtMjlhZTk1Yzc5ZTBhXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Blood Diamond is a 2006 American war drama film directed and co-produced by Edward Zwick and starring Leonardo DiCaprio, Jennifer Connelly and Djimon Hounsou.', '«Крова́вый алма́з» — американский политический боевик-триллер 2006 года, восьмой полнометражный фильм кинорежиссёра и сопродюсера Эдварда Цвика с Леонардо Ди Каприо, Дженнифер Коннелли и Джимоном Хонсу в главных ролях.', 'https://www.imdb.com/title/tt0450259/', 'movie', null, array[(cat_map ->> 'DiCaprio')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 49
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Killers of the Flower Moon')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Killers of the Flower Moon', 'Убийцы цветочной луны', 'Killers of the Flower Moon', 2023, 206, 'Martin Scorsese', '7.5/10', 'IMDb', 'tt5537002', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZWY5ZDVjNTUtODI5Yy00MjFhLWEyM2EtYzZjM2VjZTI0MTBjXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Killers of the Flower Moon is a 2023 American historical anti-western epic film directed by Martin Scorsese, who co-wrote the screenplay with Eric Roth, based on the 2017 nonfiction book. It stars Leonardo DiCaprio, Robert De Niro, Lily Gladstone, and Jesse Plemons.', '«Уби́йцы цвето́чной луны́» — американский эпический криминальный драматический фильм режиссёра Мартина Скорсезе в жанре вестерна, основанный на книге Дэвида Гранна «Убийцы цветочной луны. Нефть. Деньги. Кровь» об убийствах в округе Осейдж.', 'https://www.imdb.com/title/tt5537002/', 'movie', null, array[(cat_map ->> 'DiCaprio')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 50
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('What''s Eating Gilbert Grape')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'What''s Eating Gilbert Grape', 'Что гложет Гилберта Грейпа', 'What''s Eating Gilbert Grape', 1993, 118, 'Lasse Hallström', '7.7/10', 'IMDb', 'tt0108550', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNWM5NWI1OTQtMTJiOS00ZDMxLWE1ODQtZjQ4MDc4OGE4ZjQyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'What''s Eating Gilbert Grape is a 1993 American coming-of-age drama film directed by Lasse Hallström and starring Johnny Depp, Juliette Lewis, Mary Steenburgen, Leonardo DiCaprio and John C. Reilly.', '«Что гло́жет Ги́лберта Грейпа» — американская драма 1993 года режиссёра Лассе Халльстрёма. Фильм является экранизацией одноимённого романа Питера Хеджеса, который также выступил автором сценария.', 'https://www.imdb.com/title/tt0108550/', 'movie', null, array[(cat_map ->> 'DiCaprio')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Classics')::uuid], 51
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Her')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Her', 'Она', 'Her', 2013, 126, 'Spike Jonze', '7.9/10', 'IMDb', 'tt1798709', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjA1Nzk0OTM2OF5BMl5BanBnXkFtZTgwNjU2NjEwMDE@._V1_QL75_UX420_.jpg', 'Her is a 2013 American science fiction romantic drama film written, co-produced, and directed by Spike Jonze. It follows Theodore Twombly, a man who develops a relationship with Samantha, an artificially intelligent operating system personified through a female voice.', '«Она́» — американская фантастическая мелодрама режиссёра и сценариста Спайка Джонза. В фильме снялись Хоакин Феникс, Скарлетт Йоханссон, а также Эми Адамс, Руни Мара и Оливия Уайлд.', 'https://www.imdb.com/title/tt1798709/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Oscar Winners')::uuid], 52
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Black Swan')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Black Swan', 'Чёрный лебедь', 'Black Swan', 2010, 108, 'Darren Aronofsky', '8.0/10', 'IMDb', 'tt0947798', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNzY2NzI4OTE5MF5BMl5BanBnXkFtZTcwMjMyNDY4Mw@@._V1_QL75_UX420_.jpg', 'Black Swan is a 2010 American psychological horror film directed by Darren Aronofsky, from a screenplay by Mark Heyman, John McLaughlin, and Andres Heinz, and based on a story by Heinz.', '«Чёрный ле́бедь» — психологический триллер режиссёра Даррена Аронофски о балерине, медленно сходящей с ума во время постановки «Лебединого озера». Главные роли в фильме исполнили Натали Портман, Венсан Кассель и Мила Кунис.', 'https://www.imdb.com/title/tt0947798/', 'movie', 'Natalie Portman Best Actress Oscar', array[(cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 53
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Nightcrawler')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Nightcrawler', 'Стрингер', 'Nightcrawler', 2014, 117, 'Dan Gilroy', '7.8/10', 'IMDb', 'tt2872718', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYjMwMmI5MWQtOTU4OS00OTAyLTg0OTYtNmQ5YzExZTQ3ZWJhXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Nightcrawler is a 2014 American satirical psychological thriller film written and directed by Dan Gilroy in his directorial debut.', '«Стрингер» — американский триллер, снятый режиссёром и сценаристом Дэном Гилроем. Фильм впервые был показан на Кинофестивале в Торонто и вышел в прокат 31 октября 2014 года.', 'https://www.imdb.com/title/tt2872718/', 'movie', 'Jake Gyllenhaal Career Best', array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 54
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Predestination')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Predestination', 'Патруль времени', 'Predestination', 2014, 97, 'Michael & Peter Spierig', '7.4/10', 'IMDb', 'tt2397535', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BY2VhODM5OTUtZDJhMi00MTc5LThjNjYtZWY1M2NlNWU0N2NjXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Predestination is a 2014 Australian science fiction thriller film written and directed by Michael and Peter Spierig. The film stars Ethan Hawke, Sarah Snook, and Noah Taylor, and is based on the 1959 short story " ''—All You Zombies—''" by Robert A. Heinlein.', '«Патруль времени» — австралийский фантастический триллер режиссёров Майкла и Питера Спиригов, вышедший на экраны в 2014 году. Сценарий фильма основан на рассказе Роберта Хайнлайна «Все вы зомби», посвящённом одному из парадоксов путешествий во времени — парадоксу предопределения.', 'https://www.imdb.com/title/tt2397535/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 55
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Coherence')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Coherence', 'Связь', 'Coherence', 2013, 89, 'James Ward Byrkit', '7.1/10', 'IMDb', 'tt2866360', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNzQ3ODUzNDY2M15BMl5BanBnXkFtZTgwNzg0ODY2MTE@._V1_QL75_UX420_.jpg', 'Coherence is a 2013 American science fiction psychological thriller film written and directed by James Ward Byrkit in his directorial debut.', '«Связь» — американский научно-фантастический фильм 2013 года о компании друзей, сталкивающейся с появлением параллельной реальности, вызванной полётом кометы над Землёй. Фильм стал дебютом в режиссуре Джеймса Уорда Биркита, ранее известного главным образом по сотрудничеству с Гором Вербински.', 'https://www.imdb.com/title/tt2866360/', 'movie', 'Hidden Sci-Fi Gem', array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 56
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Mulholland Drive')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Mulholland Drive', 'Малхолланд Драйв', 'Mulholland Drive', 2001, 147, 'David Lynch', '7.9/10', 'IMDb', 'tt0166924', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNjliY2UwMjQtYjVlNi00NzExLTg1MDMtMjE2OTYwYjI0NTcxXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Mulholland Drive is a 2001 mystery film written and directed by David Lynch. Its narrative is characterized by surrealist and neo-noir elements, and follows an aspiring actress newly arrived in Los Angeles, where she befriends a car crash victim who is suffering from amnesia.', '«Малхолланд Драйв» — американский многожанровый художественный фильм 2001 года режиссера и сценариста Дэвида Линча. Сюжет повествует о том, как после автомобильной аварии на Малхолланд-драйв у женщины случается амнезия, и она с начинающей актрисой отправляется на поиски улик и ответов по всему Лос-Анджелесу.', 'https://www.imdb.com/title/tt0166924/', 'movie', 'Cannes Best Director', array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Best Acting')::uuid], 57
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Ex Machina')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Ex Machina', 'Из машины', 'Ex Machina', 2014, 108, 'Alex Garland', '7.7/10', 'IMDb', 'tt0470752', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTUxNzc0OTIxMV5BMl5BanBnXkFtZTgwNDI3NzU2NDE@._V1_QL75_UX420_.jpg', 'Ex Machina is a 2014 science fiction film, written and directed by Alex Garland in his directorial debut. It stars Domhnall Gleeson, Alicia Vikander, and Oscar Isaac. It follows a programmer who is invited by his CEO to administer the Turing test to an intelligent female humanoid robot.', '«Из машины» — британский научно-фантастический фильм, написанный и срежиссированный Алексом Гарлендом и ставший его режиссёрским дебютом. Фильм стал лауреатом премии «Оскар» в категории «Лучшие визуальные эффекты».', 'https://www.imdb.com/title/tt0470752/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 58
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Prisoners')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Prisoners', 'Пленницы', 'Prisoners', 2013, 153, 'Denis Villeneuve', '8.2/10', 'IMDb', 'tt1392214', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTg0NTIzMjQ1NV5BMl5BanBnXkFtZTcwNDc3MzM5OQ@@._V1_QL75_UX420_.jpg', 'Prisoners is a 2013 American crime thriller film directed by Denis Villeneuve and written by Aaron Guzikowski. The film has an ensemble cast including Hugh Jackman, Jake Gyllenhaal, Viola Davis, Maria Bello, Terrence Howard, Melissa Leo, and Paul Dano.', '«Пле́нницы» — детективный триллер режиссёра Дени Вильнёва по сценарию Аарона Гузиковского. В главных ролях — Хью Джекман и Джейк Джилленхол. Премьера состоялась на кинофестивале в Теллуриде 30 августа 2013 года. В России фильм вышел в прокат 26 сентября 2013.', 'https://www.imdb.com/title/tt1392214/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Top Rated')::uuid], 59
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Big Short')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Big Short', 'Игра на понижение', 'The Big Short', 2015, 130, 'Adam McKay', '7.8/10', 'IMDb', 'tt1596363', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZDZkNDQ3YjktYjBlZC00YTY1LTgxOGYtY2RhMWFhZmNkZGY3XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Big Short is a 2015 American biographical comedy drama film directed by Adam McKay from a screenplay by McKay and Charles Randolph. Based on the 2010 book by Michael Lewis, it depicts how the 2008 financial crisis was triggered by the United States housing bubble.', '«Игра на понижение» — фильм Адама Маккея, посвящённый событиям ипотечного финансового кризиса 2007—2008 годов. Сценарий фильма основан на книге Майкла Льюиса «Большая игра на понижение. Тайные пружины финансовой катастрофы». Главные роли сыграли Кристиан Бейл, Райан Гослинг, Стив Карелл и Брэд Питт.', 'https://www.imdb.com/title/tt1596363/', 'movie', null, array[(cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Best Acting')::uuid], 60
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Steve Jobs')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Steve Jobs', 'Стив Джобс', 'Steve Jobs', 2015, 122, 'Danny Boyle', '7.2/10', 'IMDb', 'tt2080374', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjE0NTA2MTEwOV5BMl5BanBnXkFtZTgwNzg4NzU2NjE@._V1_QL75_UX420_.jpg', 'Steve Jobs is a 2015 biographical drama film directed by Danny Boyle and written by Aaron Sorkin. A British-American co-production, it was adapted from the 2011 biography by Walter Isaacson and interviews conducted by Sorkin. The film covers fourteen years in the life of Apple Inc.', '«Стив Джобс» — биографическая драма, базирующаяся на истории жизни основателя фирмы Apple Стива Джобса. Режиссёром фильма выступил Дэнни Бойл, в главных ролях задействованы Майкл Фассбендер и Кейт Уинслет. Сценарий фильма основан на книге Уолтера Айзексона «Стив Джобс».', 'https://www.imdb.com/title/tt2080374/', 'movie', null, array[(cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Best Acting')::uuid], 61
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Imitation Game')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Imitation Game', 'Игра в имитацию', 'The Imitation Game', 2014, 114, 'Morten Tyldum', '8.0/10', 'IMDb', 'tt2084970', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNjI3NjY1Mjg3MV5BMl5BanBnXkFtZTgwMzk5MDQ3MjE@._V1_QL75_UX420_.jpg', 'The Imitation Game is a 2014 American biographical thriller film directed by Morten Tyldum and written by Graham Moore, based on the 1983 biography Alan Turing: The Enigma by Andrew Hodges.', '«Игра́ в имита́цию» — драма о криптографе военного времени Алане Тьюринге, который взломал код немецкой шифровальной машины «Энигма» во время Второй мировой войны и позже был привлечён к уголовной ответственности за свою гомосексуальность.', 'https://www.imdb.com/title/tt2084970/', 'movie', null, array[(cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid], 62
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('BlackBerry')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'BlackBerry', 'Кто убил BlackBerry', 'BlackBerry', 2023, 120, 'Matt Johnson', '7.3/10', 'IMDb', 'tt21867434', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYzEzZDM5NWEtODgzNC00MTE5LWFhZTYtMGE2YTkxMzFiZWIyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'BlackBerry is a 2023 Canadian biographical comedy-drama film directed by Matt Johnson from a script he wrote with Matthew Miller. It was loosely adapted from Jacquie McNish and Sean Silcoff''s book Losing the Signal: The Untold Story Behind the Extraordinary Rise and Spectacular Fall of BlackBerry.', '«Кто убил BlackBerry» — канадский биографический комедийно-драматический фильм 2023 года, снятый режиссёром Мэттом Джонсоном.', 'https://www.imdb.com/title/tt21867434/', 'movie', null, array[(cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 63
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Everything Everywhere All at Once')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Everything Everywhere All at Once', 'Всё везде и сразу', 'Everything Everywhere All at Once', 2022, 139, 'Daniel Kwan & Daniel Scheinert', '7.7/10', 'IMDb', 'tt6710474', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BOWNmMzAzZmQtNDQ1NC00Nzk5LTkyMmUtNGI2N2NkOWM4MzEyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Everything Everywhere All at Once is a 2022 American absurdist comedy-drama film written and directed by Daniel Kwan and Daniel Scheinert who produced it with Anthony and Joe Russo and Jonathan Wang.', '«Всё везде́ и сра́зу» — американский многожанровый фильм 2022 года режиссёров и сценаристов Дэниела Шайнерта и Дэна Квана, которые также выступили продюсерами ленты вместе с Энтони и Джо Руссо.', 'https://www.imdb.com/title/tt6710474/', 'movie', '7 Oscars including Best Picture', array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Best Acting')::uuid], 64
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('WarGames')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'WarGames', 'Военные игры', 'WarGames', 1983, 114, 'John Badham', '7.1/10', 'IMDb', 'tt0086567', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMmM5MDlmZWUtYTE1Mi00M2JiLTk1NzYtMTg0NTdlMzM2N2RkXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'WarGames is a 1983 American techno-thriller film directed by John Badham, written by Lawrence Lasker and Walter F. Parkes, and starring Matthew Broderick, Dabney Coleman, John Wood and Ally Sheedy.', '«Вое́нные и́гры» — американский технотриллер. Премьера состоялась на Каннском кинофестивале 1983 года. Позднее вышла новеллизация под названием «WarGames» Дэвида Бишофа. Фильм выдвигался на премию «Оскар» в трёх номинациях — «лучший сценарий», «лучшая операторская работа» и «лучшее звуковое оформление».', 'https://www.imdb.com/title/tt0086567/', 'movie', null, array[(cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Nostalgia')::uuid, (cat_map ->> 'Classics')::uuid], 65
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Snowden')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Snowden', 'Сноуден', 'Snowden', 2016, 134, 'Oliver Stone', '7.2/10', 'IMDb', 'tt3774114', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTg2MzYzNzgzOF5BMl5BanBnXkFtZTgwOTg4NzQ4OTE@._V1_QL75_UX420_.jpg', 'Snowden is a 2016 biographical thriller film directed by Oliver Stone and written by Stone and Kieran Fitzgerald.', '«Сноуден» — американский биографический и политический триллер режиссёра Оливера Стоуна по его и Кирана Фицджералда сценарию, основанному на книгах «Файлы Сноудена: История самого разыскиваемого человека в мире» Люка Хардинга и «Время спрута» Анатолия Кучерены.', 'https://www.imdb.com/title/tt3774114/', 'movie', null, array[(cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 66
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Silicon Valley')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Silicon Valley', 'Кремниевая долина', 'Silicon Valley', 2014, 28, 'Mike Judge', '8.5/10', 'IMDb', 'tt2575988', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjhhYmZjZjgtOTc3Mi00ZmY3LWI3MTUtYzcyOGMxYWFmN2YyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Silicon Valley is an American comedy television series created by Mike Judge, John Altschuler and Dave Krinsky. It premiered on HBO on April 6, 2014, and concluded on December 8, 2019, running for six seasons for a total of 53 episodes.', '«Кремниевая долина» — американский ситком, созданный Дэйвом Крински, Джоном Альтшулером и Майком Джаджем о бизнесе в Кремниевой долине. Премьера телесериала состоялась 6 апреля 2014 года на телеканале HBO. Первый сезон состоит из восьми эпизодов.', 'https://www.imdb.com/title/tt2575988/', 'series', null, array[(cat_map ->> 'IT & Tech')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Top Rated')::uuid], 67
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Soul')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Soul', 'Душа', 'Soul', 2020, 100, 'Pete Docter', '8.0/10', 'IMDb', 'tt2948372', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZTZkYjA5MDEtMjY1ZC00ODk5LThjOTUtZDYxODEzYWNjMTU2XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Soul is a 2020 American animated fantasy film directed by Pete Docter, who co-wrote it with Mike Jones and Kemp Powers.', '«Душа́» — советская широкоформатная музыкальная мелодрама, снятая в 1981 году. Режиссёр — Александр Стефанович. Главную роль в фильме исполнила певица София Ротару.', 'https://www.imdb.com/title/tt2948372/', 'movie', null, array[(cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Romance & Drama')::uuid], 68
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Coco')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Coco', 'Тайна Коко', 'Coco', 2017, 105, 'Lee Unkrich', '8.4/10', 'IMDb', 'tt2380307', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMDIyM2E2NTAtMzlhNy00ZGUxLWI1NjgtZDY5MzhiMDc5NGU3XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Coco is a 2017 American animated fantasy film directed by Lee Unkrich, and written by Adrian Molina and Matthew Aldrich.', '«Та́йна Коко́» — американский анимационный фильм в жанре фэнтези с элементами комедийной драмы, снятый студией Pixar Animation Studios и выпущенный компанией Walt Disney Pictures в 2017 году. Режиссёром фильма выступил Ли Анкрич, сорежиссёром — Эдриан Молина, продюсером — Дарла Кей Андерсон.', 'https://www.imdb.com/title/tt2380307/', 'movie', null, array[(cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Top Rated')::uuid], 69
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Fantastic Mr. Fox')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Fantastic Mr. Fox', 'Бесподобный мистер Фокс', 'Fantastic Mr. Fox', 2009, 87, 'Wes Anderson', '7.9/10', 'IMDb', 'tt0432283', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYTA1ZTIxZDUtNGFjYS00YTc5LTgzNDMtZWNjYjBlMzI2OTk3XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Fantastic Mr. Fox is a 2009 stop motion animated adventure comedy film directed by Wes Anderson, who co-wrote it with Noah Baumbach, based on the 1970 novel by Roald Dahl. It stars George Clooney, Meryl Streep, Jason Schwartzman, Bill Murray, Willem Dafoe, and Owen Wilson.', '«Бесподобный мистер Фокс» — кукольный мультфильм Уэса Андерсона, снятый по мотивам одноимённой книги Роальда Даля. Это первый мультфильм режиссёра Уэса Андерсона. Выпущен осенью 2009 года. Занимает 15 место в списке самых кассовых кукольных мультфильмов.', 'https://www.imdb.com/title/tt0432283/', 'movie', null, array[(cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 70
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Ratatouille')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Ratatouille', 'Рататуй', 'Ratatouille', 2007, 111, 'Brad Bird', '8.1/10', 'IMDb', 'tt0382932', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTMzODU0NTkxMF5BMl5BanBnXkFtZTcwMjQ4MzMzMw@@._V1_QL75_UX420_.jpg', 'Ratatouille is a 2007 American animated comedy-drama film written and directed by Brad Bird, from a story by Jan Pinkava, Jim Capobianco and Bird.', 'Ратату́й — традиционное овощное блюдо прованской кухни из сладкого перца, баклажанов, помидоров и кабачков, во многом похожее на овощное рагу, баклажанную икру и венгерское лечо.', 'https://www.imdb.com/title/tt0382932/', 'movie', null, array[(cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Nostalgia')::uuid], 71
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Lion King')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Lion King', 'Король Лев', 'The Lion King', 1994, 88, 'Roger Allers & Rob Minkoff', '8.5/10', 'IMDb', 'tt0110357', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZGRiZDZhZjItM2M3ZC00Y2IyLTk3Y2MtMWY5YjliNDFkZTJlXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Lion King is a 1994 American animated musical drama film directed by Roger Allers and Rob Minkoff and written by Irene Mecchi, Jonathan Roberts, and Linda Woolverton.', '«Король Лев» — американский анимационный музыкальный драматический фильм о взрослении 1994 года производства студии Walt Disney Feature Animation и выпущенный компанией Walt Disney Pictures. Он 32-й полнометражный мультфильм Disney и пятый, снятый во времена Ренессанса «Диснея».', 'https://www.imdb.com/title/tt0110357/', 'movie', null, array[(cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Nostalgia')::uuid, (cat_map ->> 'Top Rated')::uuid], 72
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Inside Out')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Inside Out', 'Головоломка', 'Inside Out', 2015, 95, 'Pete Docter', '8.1/10', 'IMDb', 'tt2096673', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BOTgxMDQwMDk0OF5BMl5BanBnXkFtZTgwNjU5OTg2NDE@._V1_QL75_UX420_.jpg', 'Inside Out is a 2015 American animated coming-of-age film directed by Pete Docter who co-wrote it with Meg LeFauve and Josh Cooley.', 'Головоломка — непростая задача, для решения которой, как правило, требуется сообразительность, а не специальные знания высокого уровня.', 'https://www.imdb.com/title/tt2096673/', 'movie', null, array[(cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Comedy')::uuid], 73
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Klaus')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Klaus', 'Клаус', 'Klaus', 2019, 96, 'Sergio Pablos', '8.2/10', 'IMDb', 'tt4729430', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Klaus is a 2019 animated Christmas comedy film co-written, co-produced, and directed by Sergio Pablos in his directorial debut, produced by his company the SPA Studios and distributed by Netflix. A traditionally animated film, it stars the voices of Jason Schwartzman, J. K.', '', 'https://www.imdb.com/title/tt4729430/', 'movie', null, array[(cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Nostalgia')::uuid, (cat_map ->> 'Top Rated')::uuid], 74
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Princess Mononoke')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Princess Mononoke', 'Принцесса Мононоке', 'Princess Mononoke', 1997, 134, 'Hayao Miyazaki', '8.3/10', 'IMDb', 'tt0119698', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZTcyN2Y0MDYtMGI1NC00MWQ1LWFhZGMtN2U4NTcxZGYyNjljXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Princess Mononoke is a 1997 Japanese animated epic historical fantasy film written and directed by Hayao Miyazaki.', '«Принцесса Мононоке» (яп. もののけ姫 Мононокэ-химэ, «Принцесса мстительных духов») — полнометражный аниме-фильм режиссёра Хаяо Миядзаки, выпущенный в 1997 году студией «Гибли». В том же году он стал самым кассовым фильмом в истории Японии, но впоследствии уступил эту позицию «Титанику».', 'https://www.imdb.com/title/tt0119698/', 'movie', null, array[(cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid], 75
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Howl''s Moving Castle')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Howl''s Moving Castle', 'Ходячий замок', 'Howl''s Moving Castle', 2004, 119, 'Hayao Miyazaki', '8.2/10', 'IMDb', 'tt0347149', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTY1OTg0MjE3MV5BMl5BanBnXkFtZTcwNTUxMTkyMQ@@._V1_QL75_UX420_.jpg', 'Howl''s Moving Castle is a 2004 Japanese animated fantasy film written and directed by Hayao Miyazaki, based on Diana Wynne Jones'' 1986 novel. The film was produced by Toshio Suzuki, animated by Studio Ghibli, and distributed by Toho. It stars the voices of Chieko Baisho, Takuya Kimura, and Akihiro Miwa.', '«Ходячий за́мок» (яп. ハウルの動く城 Хауру но угоку сиро, букв. «Движущийся замок Хаула») — полнометражный мультипликационный фильм, выпущенный студией Ghibli в 2004 году. Создан японским режиссёром Хаяо Миядзаки по мотивам одноимённого сказочного романа английской писательницы Дианы Уинн Джонс.', 'https://www.imdb.com/title/tt0347149/', 'movie', null, array[(cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Top Rated')::uuid], 76
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Stalker')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Stalker', 'Сталкер', 'Stalker', 1979, 162, 'Andrei Tarkovsky', '8.0/10', 'IMDb', 'tt0079944', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMDIzMDRiYjgtM2U1Yy00MjlhLTliODMtM2E5NDI5Njc3YmZkXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Stalker is a 1979 Soviet post-apocalyptic drama film directed by Andrei Tarkovsky with a screenplay written by Arkady and Boris Strugatsky, loosely based on their 1972 novel Roadside Picnic.', '«Ста́лкер» — советский фантастический фильм-притча режиссёра Андрея Тарковского, снятый на киностудии «Мосфильм» в 1979 году по сценарию братьев Стругацких, написанному по мотивам их повести «Пикник на обочине». Одно из наиболее значительных произведений в творчестве Андрея Тарковского.', 'https://www.imdb.com/title/tt0079944/', 'movie', 'Cannes Ecumenical Jury Prize', array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Classics')::uuid], 77
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Pianist')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Pianist', 'Пианист', 'The Pianist', 2002, 150, 'Roman Polanski', '8.5/10', 'IMDb', 'tt0253474', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjEwNmEwYjgtNTk3ZC00NjljLTg5ZDctZTY3ZGQwZjRkZmQxXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Pianist is a 2002 epic biographical historical drama film co-produced and directed by Roman Polanski, with a script by Ronald Harwood, and starring Adrien Brody.', '', 'https://www.imdb.com/title/tt0253474/', 'movie', 'Palme d''Or · Adrien Brody Oscar', array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid], 78
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Drive My Car')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Drive My Car', 'Сядь за руль моей машины', 'Drive My Car', 2021, 179, 'Ryusuke Hamaguchi', '7.5/10', 'IMDb', 'tt14039582', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BOGE5ZWRhYjYtNzVkMS00ZGU3LTg2MTMtODYyMmJlMDMyZjU0XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Drive My Car is a 2021 Japanese drama film directed by Ryusuke Hamaguchi, who co-wrote the screenplay with Takamasa Oe.', '', 'https://www.imdb.com/title/tt14039582/', 'movie', 'Cannes Best Screenplay · Oscar Winner', array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Romance & Drama')::uuid], 79
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Portrait of a Lady on Fire')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Portrait of a Lady on Fire', 'Портрет девушки в огне', 'Portrait of a Lady on Fire', 2019, 122, 'Céline Sciamma', '8.0/10', 'IMDb', 'tt8613070', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZjJlYWJlYmMtNjMyMS00ZDgxLTlmNjAtOTJhMzBiZWM5N2VmXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'On an isolated island in Brittany at the end of the 18th century, a female painter is obliged to paint a wedding portrait of a reluctant young woman in secret.', 'На уединённом острове в Бретани конца XVIII века художница тайно пишет свадебный портрет девушки, не желающей выходить замуж.', 'https://www.imdb.com/title/tt8613070/', 'movie', 'Cannes Best Screenplay', array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Romance & Drama')::uuid], 80
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('In the Mood for Love')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'In the Mood for Love', 'Любовное настроение', 'In the Mood for Love', 2000, 98, 'Wong Kar-wai', '8.0/10', 'IMDb', 'tt0118694', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BN2Q4NjllMDgtOTk2Zi00YzM1LWJmOTMtNmRiZDgyZGJmMjQzXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Two neighbors in 1962 Hong Kong form a deep, unspoken bond after both suspect their spouses of extramarital affairs, agreeing to keep their connection platonic.', 'В Гонконге 1962 года двое соседей обнаруживают неверность своих супругов и постепенно сближаются, пытаясь не переступить черту.', 'https://www.imdb.com/title/tt0118694/', 'movie', 'Cannes Best Actor (Tony Leung)', array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Classics')::uuid], 81
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Another Round')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Another Round', 'Ещё по одной', 'Another Round', 2020, 117, 'Thomas Vinterberg', '7.7/10', 'IMDb', 'tt10288566', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNjYxN2EwYjUtNzdiOS00NTgwLTgwNzMtZmE1NGMzYTYxNzBjXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Four exhausted high school teachers test a philosophical theory that maintaining a constant low level of alcohol in the blood unlocks creativity and joy in life.', 'Четверо уставших школьных учителей решают проверить теорию о том, что лёгкий постоянный уровень алкоголя в крови делает жизнь ярче и свободнее.', 'https://www.imdb.com/title/tt10288566/', 'movie', 'Oscar Best International Feature', array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Comedy')::uuid], 82
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('La Haine')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'La Haine', 'Ненависть', 'La Haine', 1995, 98, 'Mathieu Kassovitz', '8.1/10', 'IMDb', 'tt0113247', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMThlMDA3NDYtZGM2Zi00NmJhLThlYWItZjViZTkzZWU1ZWRiXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Over twenty-four tense hours in the Paris suburbs following a violent riot, three young friends navigate police hostility, anger, and an uncertain future.', '«Ненависть» — французский чёрно-белый кинофильм 1995 года, написанный, смонтированный и снятый Матьё Кассовицем. Главные роли исполняют Венсан Кассель, Юбер Кунде и Саид Тагмауи.', 'https://www.imdb.com/title/tt0113247/', 'movie', 'Cannes Best Director', array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Classics')::uuid], 83
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Uncut Gems')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Uncut Gems', 'Неогранённые алмазы', 'Uncut Gems', 2019, 135, 'Josh & Benny Safdie', '7.4/10', 'IMDb', 'tt5727208', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNmI0YjA5NjItYzExYi00NzkxLTkxNDctNGJjYTZhM2M0NDQ0XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'A charismatic, debt-ridden New York City jeweler makes a series of high-stakes bets that could lead to the windfall of a lifetime—or total ruin.', 'Азартный нью-йоркский ювелир в долгах делает серию безумных ставок ради главного куша в своей жизни, балансируя на грани краха.', 'https://www.imdb.com/title/tt5727208/', 'movie', 'Adam Sandler Career Best', array[(cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 84
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('City of God')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'City of God', 'Город Бога', 'City of God', 2002, 130, 'Fernando Meirelles & Kátia Lund', '8.6/10', 'IMDb', 'tt0317248', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYjY4NGI5OTUtY2ZlZS00Zjk4LTk5N2MtN2JmYWVjNGNmMGRlXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'In the violent favelas of Rio de Janeiro, two boys grow up on diverging paths—one becomes a photographer documenting the streets, the other a feared kingpin.', 'В жестоких фавелах Рио-де-Жанейро судьбы двух ребят расходятся: один берётся за фотоаппарат, чтобы запечатлеть реальность, другой строит криминальную империю.', 'https://www.imdb.com/title/tt0317248/', 'movie', null, array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid], 85
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Hunt')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Hunt', 'Охота', 'The Hunt', 2012, 115, 'Thomas Vinterberg', '8.3/10', 'IMDb', 'tt2106476', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTg2NDg3ODg4NF5BMl5BanBnXkFtZTcwNzk3NTc3Nw@@._V1_QL75_UX420_.jpg', 'A beloved kindergarten teacher in a tight-knit Danish town sees his life shattered overnight when a child''s innocent lie triggers mass hysteria.', 'Жизнь уважаемого воспитателя в маленьком датском городке рушится в один день, когда случайная детская ложь оборачивается травлей.', 'https://www.imdb.com/title/tt2106476/', 'movie', 'Mads Mikkelsen Cannes Best Actor', array[(cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Top Rated')::uuid], 86
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Amadeus')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Amadeus', 'Амадей', 'Amadeus', 1984, 160, 'Miloš Forman', '8.4/10', 'IMDb', 'tt0086879', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMzc2MjM0NTMtOGY4NC00NzY1LWE2ODUtZjMzY2RhNGNkZDAyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The life, brilliance, and tragic downfall of Wolfgang Amadeus Mozart as recalled by his fiercely jealous Viennese court rival, Antonio Salieri.', 'История гениальности и трагического заката Вольфганга Амадея Моцарта глазами его завистливого соперника при венском дворе — Антонио Сальери.', 'https://www.imdb.com/title/tt0086879/', 'movie', '8 Oscars including Best Picture', array[(cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid], 87
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Lives of Others')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Lives of Others', 'Жизнь других', 'The Lives of Others', 2006, 137, 'Florian Henckel von Donnersmarck', '8.4/10', 'IMDb', 'tt0405094', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYjM1N2Q0YWEtN2E5MC00NDM3LTk2NTEtMTc1NTk5OTA5ZGIzXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Lives of Others is a 2006 German drama film written and directed by Florian Henckel von Donnersmarck, marking his feature film directorial debut.', '', 'https://www.imdb.com/title/tt0405094/', 'movie', null, array[(cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Top Rated')::uuid], 88
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Banshees of Inisherin')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Banshees of Inisherin', 'Банши Инишерина', 'The Banshees of Inisherin', 2022, 114, 'Martin McDonagh', '7.6/10', 'IMDb', 'tt11813216', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BOTkzMWI4OTEtMTk0MS00MTUxLWI4NTYtYmRiNWM4Zjc1MGRhXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Banshees of Inisherin is a 2022 British black tragicomedy film directed, written, and co-produced by Martin McDonagh.', '', 'https://www.imdb.com/title/tt11813216/', 'movie', null, array[(cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 89
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('One Flew Over the Cuckoo''s Nest')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'One Flew Over the Cuckoo''s Nest', 'Пролетая над гнездом кукушки', 'One Flew Over the Cuckoo''s Nest', 1975, 133, 'Miloš Forman', '8.6/10', 'IMDb', 'tt0073486', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYjBkMjgzMzYtNzRiMS00NDc3LWE4YTUtZjYxYjZhNjNhYzhhXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'One Flew Over the Cuckoo''s Nest is a 1975 American psychological comedy-drama film directed by Miloš Forman, based on the 1962 novel of the same name by Ken Kesey. The film stars Jack Nicholson as a new patient at a mental institution and Louise Fletcher as the abusive head nurse.', '', 'https://www.imdb.com/title/tt0073486/', 'movie', 'Big Five Oscar Sweep · Jack Nicholson', array[(cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid], 90
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Grand Budapest Hotel')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Grand Budapest Hotel', 'Отель «Гранд Будапешт»', 'The Grand Budapest Hotel', 2014, 99, 'Wes Anderson', '8.1/10', 'IMDb', 'tt2278388', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMzM5NjUxOTEyMl5BMl5BanBnXkFtZTgwNjEyMDM0MDE@._V1_QL75_UX420_.jpg', 'The Grand Budapest Hotel is a 2014 comedy-drama film written and directed by Wes Anderson. The film''s seventeen-actor ensemble cast is led by Ralph Fiennes as Monsieur Gustave H., famed concierge of a twentieth-century mountainside resort in the fictional country of Zubrowka.', '', 'https://www.imdb.com/title/tt2278388/', 'movie', null, array[(cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Top Rated')::uuid], 91
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Schindler''s List')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Schindler''s List', 'Список Шиндлера', 'Schindler''s List', 1993, 195, 'Steven Spielberg', '9.0/10', 'IMDb', 'tt0108052', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNjM1ZDQxYWUtMzQyZS00MTE1LWJmZGYtNGUyNTdlYjM3ZmVmXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Schindler''s List is a 1993 American historical drama film directed and co-produced by Steven Spielberg and written by Steven Zaillian. It is based on the historical novel Schindler''s Ark (1982) by Thomas Keneally.', '', 'https://www.imdb.com/title/tt0108052/', 'movie', '7 Oscars including Best Picture', array[(cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid], 92
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Poor Things')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Poor Things', 'Бедные-несчастные', 'Poor Things', 2023, 141, 'Yorgos Lanthimos', '7.7/10', 'IMDb', 'tt14230458', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYWU2MjRjZTYtMjVkMS00MTBjLWFiMTAtYmZlYTk1YjkyMWFkXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Poor Things is a 2023 film directed by Yorgos Lanthimos and written by Tony McNamara, based on the 1992 novel by Alasdair Gray.', '', 'https://www.imdb.com/title/tt14230458/', 'movie', 'Emma Stone Best Actress Oscar', array[(cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Comedy')::uuid], 93
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Spider-Man: Brand New Day')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Spider-Man: Brand New Day', 'Человек-паук: Новый день', 'Spider-Man: Brand New Day', 2026, null, 'Destin Daniel Cretton', '7.8/10', 'IMDb', 'tt22084616', '{}'::text[], 'https://image.tmdb.org/t/p/w342/bjiS5ipwxb9JFy3XRRN4OAilSeX.jpg', 'Spider-Man: Brand New Day is a 2026 American superhero film based on the Marvel Comics character Spider-Man. Produced by Columbia Pictures, Marvel Studios, and Pascal Pictures, and distributed by Sony Pictures Releasing, it is the 38th film in the Marvel Cinematic Universe (MCU) and the fourth film in the…', 'Новая глава истории Питера Паркера в мире, где никто больше не помнит, кто скрывается под маской Человека-паука.', 'https://www.imdb.com/title/tt22084616/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Top Rated')::uuid], 94
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Dune: Part Three')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Dune: Part Three', 'Дюна: Часть третья', 'Dune: Part Three', 2026, null, 'Denis Villeneuve', '7.8/10', 'IMDb', 'tt31378509', '{}'::text[], 'https://image.tmdb.org/t/p/w342/d43fvHQsIMa4kpyhKXw0haEJIvI.jpg', 'Dune: Part Three is a 2026 epic space opera film directed by Denis Villeneuve, from a screenplay he wrote with Brian K. Vaughan. Based on the Dune novels by Frank Herbert, it is the sequel to Dune: Part Two (2024) and the final installment of a trilogy of films developed by Villeneuve and Legendary Pictures.', 'Завершение трилогии Дени Вильнёва по роману «Мессия Дюны» о цене власти и пророчества Пола Атрейдеса.', 'https://www.imdb.com/title/tt31378509/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid], 95
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Avengers: Doomsday')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Avengers: Doomsday', 'Мстители: Судный день', 'Avengers: Doomsday', 2026, null, 'Anthony & Joe Russo', '6.7/10', 'IMDb', 'tt21357150', '{}'::text[], 'https://image.tmdb.org/t/p/w342/jzPwsojjFStf5lR5Nm07w2hH56G.jpg', 'Avengers: Doomsday is a 2026 American superhero film based on Marvel Comics featuring the superhero team the Avengers.', 'Кроссовер киновселенной Marvel, в котором героям предстоит столкнуться с Доктором Думом.', 'https://www.imdb.com/title/tt21357150/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid], 96
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Dark')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Dark', 'Тьма', 'Dark', 2017, 53, 'Baran bo Odar & Jantje Friese', '8.7/10', 'IMDb', 'tt5753856', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTUzNjQ2MTY5NV5BMl5BanBnXkFtZTgwOTAzNTQxNDM@._V1_QL75_UX420_.jpg', 'A family saga with a supernatural twist, Dark is set in a German town in present day where the disappearance of two young children exposes the double lives and fractured relationships among four families.', 'Исчезновение двух детей в маленьком немецком городке Винден вскрывает запутанные тайны четырёх семей и временные петли на протяжении поколений.', 'https://www.imdb.com/title/tt5753856/', 'series', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 97
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Polar Express')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Polar Express', 'Полярный экспресс', 'The Polar Express', 2004, null, 'Robert Zemeckis', '6.6/10', 'IMDb', 'tt0338348', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTM1NTU0NTE4MV5BMl5BanBnXkFtZTcwMTQ0MjEzMw@@._V1_QL75_UX420_.jpg', 'The Polar Express is a 2004 American animated Christmas film directed by Robert Zemeckis, who co-wrote the screenplay with William Broyles Jr., based on the 1985 children''s book of the same name by Chris Van Allsburg.', 'В канун Рождества мальчик, начавший сомневаться в чудесах, садится на волшебный поезд, идущий прямо на Северный полюс.', 'https://www.imdb.com/title/tt0338348/', 'movie', null, array[(cat_map ->> 'Nostalgia')::uuid, (cat_map ->> 'Animation & Disney')::uuid], 98
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Spider-Man')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Spider-Man', 'Человек-паук', 'Spider-Man', 2002, null, 'Sam Raimi', '7.5/10', 'IMDb', 'tt0145487', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMDc4NzYzNzUtZmJhYS00MWQzLWE2OWMtZjExMDkzYTYxYjE5XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Spider-Man is a 2002 American superhero film directed by Sam Raimi and written by David Koepp. Based on the Marvel Comics character Spider-Man, it is the first film in Raimi''s Spider-Man trilogy (2002–2007), and stars Tobey Maguire, Willem Dafoe, Kirsten Dunst, James Franco, Cliff Robertson, and Rosemary…', 'Скромный школьник Питер Паркер после укуса генетически изменённого паука обретает сверхспособности и учится великой ответственности.', 'https://www.imdb.com/title/tt0145487/', 'movie', null, array[(cat_map ->> 'Nostalgia')::uuid, (cat_map ->> 'Top Rated')::uuid], 99
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Incendies')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Incendies', 'Пожары', 'Incendies', 2010, null, 'Denis Villeneuve', '8.3/10', 'IMDb', 'tt1255953', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYWFmMjdmNjctNzhhOC00ZmMzLTkwOGItMmVmZDU4MjE2MTYwXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Incendies is a 2010 mystery drama film directed by Denis Villeneuve, who co-wrote the screenplay with Valérie Beaugrand-Champagne. Adapted from Wajdi Mouawad''s play of the same name, Incendies stars Lubna Azabal, Mélissa Désormeaux-Poulin, Maxim Gaudette, and Rémy Girard.', 'После смерти матери близнецы Жанна и Симон отправляются на Ближний Восток, чтобы вручить два письма и раскрыть ошеломляющую семейную тайну.', 'https://www.imdb.com/title/tt1255953/', 'movie', null, array[(cat_map ->> 'Classics')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Best Acting')::uuid], 100
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Django Unchained')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Django Unchained', 'Джанго освобождённый', 'Django Unchained', 2012, null, 'Quentin Tarantino', '8.5/10', 'IMDb', 'tt1853728', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjIyNTQ5NjQ1OV5BMl5BanBnXkFtZTcwODg1MDU4OA@@._V1_QL75_UX420_.jpg', 'Django Unchained is a 2012 American revisionist Western film written and directed by Quentin Tarantino. Produced by Tarantino''s A Band Apart and Columbia Pictures, it stars Jamie Foxx, Christoph Waltz, Leonardo DiCaprio, Kerry Washington, and Samuel L.', 'Охотник за головами освобождает раба Джанго и помогает ему выследить жестокого плантатора, чтобы спасти жену.', 'https://www.imdb.com/title/tt1853728/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Tarantino')::uuid, (cat_map ->> 'DiCaprio')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid], 101
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Departed')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Departed', 'Отступники', 'The Departed', 2006, null, 'Martin Scorsese', '8.5/10', 'IMDb', 'tt0407887', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTI1MTY2OTIxNV5BMl5BanBnXkFtZTYwNjQ4NjY3._V1_QL75_UX420_.jpg', 'The Departed is a 2006 neo-noir crime thriller film, directed by Martin Scorsese and written by William Monahan.', 'Два выпускника полицейской академии оказываются по разные стороны баррикад: один — крот мафии в полиции, другой — агент под прикрытием у мафии.', 'https://www.imdb.com/title/tt0407887/', 'movie', 'Best Picture Oscar · Martin Scorsese', array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'DiCaprio')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid], 102
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Goodfellas')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Goodfellas', 'Славные парни', 'Goodfellas', 1990, null, 'Martin Scorsese', '8.7/10', 'IMDb', 'tt0099685', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BN2E5NzI2ZGMtY2VjNi00YTRjLWI1MDUtZGY5OWU1MWJjZjRjXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Goodfellas is a 1990 American gangster film directed by Martin Scorsese, who also writer with Nicholas Pileggi, and produced by Irwin Winkler. It is a film adaptation of Pileggi''s 1985 nonfiction book Wiseguy.', 'Эталонная гангстерская сага Мартина Скорсезе о взлёте и падении Генри Хилла в мире нью-йоркской мафии.', 'https://www.imdb.com/title/tt0099685/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Top Rated')::uuid], 103
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Godfather')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Godfather', 'Крёстный отец (все части)', 'The Godfather', 1972, null, 'Francis Ford Coppola', '9.2/10', 'IMDb', 'tt0068646', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNGEwYjgwOGQtYjg5ZS00Njc1LTk2ZGEtM2QwZWQ2NjdhZTE5XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Godfather is a 1972 American epic gangster film directed by Francis Ford Coppola, who co-wrote the screenplay with Mario Puzo based on Puzo''s best-selling 1969 novel.', 'Эпическая история могущественной сицилийской семьи Корлеоне и превращения Майкла в безжалостного дона мафии.', 'https://www.imdb.com/title/tt0068646/', 'movie', 'Best Picture Oscar', array[(cat_map ->> 'Classics')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Top Rated')::uuid], 104
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Devil''s Advocate')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Devil''s Advocate', 'Адвокат дьявола', 'The Devil''s Advocate', 1997, null, 'Taylor Hackford', '7.5/10', 'IMDb', 'tt0118971', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNGIxZmU2ZjEtYjc3OC00Y2FiLWE2ZTQtZGI3NzE0YmRhOTMxXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Devil''s Advocate is a 1997 supernatural horror film directed by Taylor Hackford, written by Jonathan Lemkin and Tony Gilroy, and starring Keanu Reeves, Al Pacino and Charlize Theron.', 'Блестящий молодой адвокат переезжает в Нью-Йорк по приглашению харизматичного главы крупной юридической фирмы, чьи амбиции выходят далеко за пределы закона.', 'https://www.imdb.com/title/tt0118971/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Classics')::uuid], 105
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Scent of a Woman')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Scent of a Woman', 'Запах женщины', 'Scent of a Woman', 1992, null, 'Martin Brest', '8.0/10', 'IMDb', 'tt0105323', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNzc5ODg2NzMtYTQ4MS00MWFiLWI5NWMtNWNkODNmZjE0ZGVjXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Scent of a Woman is a 1992 American drama film produced and directed by Martin Brest that tells the story of a preparatory school student who takes a short-term job near Thanksgiving as a companion and assistant to a retired Army lieutenant colonel who is blind, depressed and irritable.', 'Студент соглашается присмотреть на выходные за слепым отставным полковником Фрэнком Слэйдом — и поездка в Нью-Йорк меняет обоих.', 'https://www.imdb.com/title/tt0105323/', 'movie', null, array[(cat_map ->> 'Classics')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid], 106
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Wild Robot')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Wild Robot', 'Дикий робот', 'The Wild Robot', 2024, null, 'Chris Sanders', '8.1/10', 'IMDb', 'tt29623480', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZWNiZjVlZTUtNGUwYi00MjJmLTg2MDctNWEzYTJiMzY1ODc4XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Wild Robot is a 2024 American animated science fiction film written and directed by Chris Sanders, based on the 2016 novel by Peter Brown.', 'Робот Роз попадает на необитаемый остров, учится выживать среди диких зверей и становится приёмной матерью маленькому гусёнку.', 'https://www.imdb.com/title/tt29623480/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Nostalgia')::uuid, (cat_map ->> 'Animation & Disney')::uuid], 107
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Flow')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Flow', 'Поток (про чёрного кота)', 'Flow', 2024, null, 'Gints Zilbalodis', '7.8/10', 'IMDb', 'tt4772188', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYTcxYjk2MzItNTgxNy00MjM5LTg5NTItM2EzZTQ4NzgxMDU0XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Flow is a 2024 independent animated dystopian adventure film directed by Gints Zilbalodis, written and produced by Zilbalodis and Matīss Kaža.', 'Оскароносный медитативный мультфильм без единого слова о чёрном коте, спасающемся от великого наводнения в одной лодке с другими животными.', 'https://www.imdb.com/title/tt4772188/', 'movie', 'Oscar Best Animated Feature · Cannes Un Certain Regard', array[(cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Nostalgia')::uuid, (cat_map ->> 'Animation & Disney')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid], 108
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Don''t Look Up')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Don''t Look Up', 'Не смотрите наверх', 'Don''t Look Up', 2021, null, 'Adam McKay', '7.1/10', 'IMDb', 'tt11286314', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjhhNWFjNzctYTJjOS00MDc0LThiNjItZmM0ZDVmMWViY2UzXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Don''t Look Up is a 2021 American political satire black comedy film written, co-produced, and directed by Adam McKay from a story he co-wrote with David Sirota.', 'Двое астрономов обнаруживают гигантскую комету, летящую к Земле, но медиа и политики предпочитают превратить апокалипсис в шоу.', 'https://www.imdb.com/title/tt11286314/', 'movie', null, array[(cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'DiCaprio')::uuid], 109
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Silence of the Lambs')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Silence of the Lambs', 'Молчание ягнят', 'The Silence of the Lambs', 1991, null, 'Jonathan Demme', '8.6/10', 'IMDb', 'tt0102926', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNDdhOGJhYzctYzYwZC00YmI2LWI0MjctYjg4ODdlMDExYjBlXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Silence of the Lambs is a 1991 American psychological horror thriller film directed by Jonathan Demme and written by Ted Tally, adapted from Thomas Harris''s 1988 novel.', 'Молодая курсантка ФБР Кларисса Старлинг обращается за помощью к блестящему психиатру-каннибалу Ганнибалу Лектеру, чтобы поймать серийного убийцу.', 'https://www.imdb.com/title/tt0102926/', 'movie', 'Big Five Oscar Sweep', array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Top Rated')::uuid], 110
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Oldboy')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Oldboy', 'Олдбой (азиатский оригинал)', 'Oldboy', 2003, null, 'Park Chan-wook', '8.3/10', 'IMDb', 'tt0364569', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTAwNzNjYWItZmI0Ni00ZTcyLWIwNWMtZjlmNGMxZTEyYTJmXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Oldboy (Korean: 올드보이) is a 2003 South Korean action thriller film directed and co-written by Park Chan-wook. A loose adaptation of the Japanese manga Old Boy by Garon Tsuchiya and Nobuaki Minegishi, the film follows Oh Dae-su, who is imprisoned for 15 years without knowing the identity of his captor or his…', 'Мужчину без объяснений держат в частной тюрьме пятнадцать лет, а затем внезапно отпускают, давая пять дней на разгадку причины.', 'https://www.imdb.com/title/tt0364569/', 'movie', 'Cannes Grand Prix Winner', array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid], 111
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Yes Man')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Yes Man', 'Всегда говори «Да»', 'Yes Man', 2008, null, 'Peyton Reed', '6.8/10', 'IMDb', 'tt1068680', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZWQ4YzBiMzgtM2ZhZC00ZDQ5LWFiZjgtNmFlNzZlMTBkZTJhXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Yes Man is a 2008 romantic comedy film directed by Peyton Reed, written by Nicholas Stoller, Jarrad Paul and Christofer Tufton, and starring Jim Carrey. The film is based loosely on the 2005 memoir of the same name by the British humorist Danny Wallace, who also makes a cameo appearance in the film.', 'Замкнутый банковский служащий Карл решает в рамках тренинга отвечать «да» на любое предложение — и его жизнь переворачивается.', 'https://www.imdb.com/title/tt1068680/', 'movie', null, array[(cat_map ->> 'Jim Carrey')::uuid, (cat_map ->> 'Comedy')::uuid], 112
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Bruce Almighty')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Bruce Almighty', 'Брюс Всемогущий', 'Bruce Almighty', 2003, null, 'Tom Shadyac', '6.8/10', 'IMDb', 'tt0315327', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZWM2ZjA2OTctZmRhMy00ZDIzLTkwZGQtYTRlNmQwZWZmMDBlXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Bruce Almighty is a 2003 American supernatural comedy film starring Jim Carrey. The film follows Bruce Nolan, a down-on-his-luck television reporter who accuses God of not doing his job correctly and is offered the chance to try being God himself for one week.', 'Невезучий телерепортёр получает от Бога всемогущество на одну неделю, но быстро понимает, что управлять миром сложнее, чем кажется.', 'https://www.imdb.com/title/tt0315327/', 'movie', null, array[(cat_map ->> 'Jim Carrey')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Nostalgia')::uuid], 113
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Truman Show')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Truman Show', 'Шоу Трумана', 'The Truman Show', 1998, null, 'Peter Weir', '8.2/10', 'IMDb', 'tt0120382', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNzA3ZjZlNzYtMTdjMy00NjMzLTk5ZGYtMTkyYzNiOGM1YmM3XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Truman Show is a 1998 American comedy-drama film directed by Peter Weir, and written and co-produced by Andrew Niccol. It stars Jim Carrey as Truman Burbank, a man who is unaware that he is living on a colossal soundstage, and that his life is the subject of a reality television show.', 'Труман Бёрбанк даже не подозревает, что вся его жизнь с рождения транслируется в прямом эфире на весь мир внутри гигантской декорации.', 'https://www.imdb.com/title/tt0120382/', 'movie', null, array[(cat_map ->> 'Jim Carrey')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Best Acting')::uuid], 114
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Eternal Sunshine of the Spotless Mind')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Eternal Sunshine of the Spotless Mind', 'Вечное сияние чистого разума', 'Eternal Sunshine of the Spotless Mind', 2004, null, 'Michel Gondry', '8.3/10', 'IMDb', 'tt0338013', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTY4NzcwODg3Nl5BMl5BanBnXkFtZTcwNTEwOTMyMw@@._V1_QL75_UX420_.jpg', 'Eternal Sunshine of the Spotless Mind is a 2004 American science fiction romantic drama film directed by Michel Gondry and written by Charlie Kaufman from a story by Gondry, Kaufman, and Pierre Bismuth. It stars Jim Carrey and Kate Winslet as a couple who undergo memory erasure after they break up.', 'После болезненного расставания Джоэл решает стереть воспоминания о Клементине, но прямо во время процедуры осознаёт, как сильно её любит.', 'https://www.imdb.com/title/tt0338013/', 'movie', null, array[(cat_map ->> 'Jim Carrey')::uuid, (cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid], 115
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Jojo Rabbit')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Jojo Rabbit', 'Кролик Джоджо', 'Jojo Rabbit', 2019, null, 'Taika Waititi', '7.9/10', 'IMDb', 'tt2584384', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYmFmNmUyMjYtZTFjNS00OWQyLThhZmMtMGZkYTQ3YjY0ZDQ1XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Jojo Rabbit is a 2019 satirical comedy-drama film written and directed by Taika Waititi, adapted from Christine Leunens'' 2008 book Caging Skies.', 'Тонкая сатирическая трагикомедия Тайки Вайтити о десятилетнем мальчике, чьё мировоззрение рушится, когда он узнаёт тайну своей матери.', 'https://www.imdb.com/title/tt2584384/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Oscar Winners')::uuid], 116
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Gladiator')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Gladiator', 'Гладиатор', 'Gladiator', 2000, null, 'Ridley Scott', '8.5/10', 'IMDb', 'tt0172495', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYWQ4YmNjYjEtOWE1Zi00Y2U4LWI4NTAtMTU0MjkxNWQ1ZmJiXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Gladiator is a 2000 epic action adventure drama film directed by Ridley Scott and written by David Franzoni, John Logan, and William Nicholson from a story by Franzoni. It stars Russell Crowe, Joaquin Phoenix, Connie Nielsen, Oliver Reed, Derek Jacobi, Djimon Hounsou, and Richard Harris.', 'Преданный римский полководец Максимус становится рабом и выходит на арену Колизея, чтобы отомстить императору за гибель семьи.', 'https://www.imdb.com/title/tt0172495/', 'movie', '5 Oscars including Best Picture', array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid], 117
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Mr. Nobody')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Mr. Nobody', 'Господин Никто', 'Mr. Nobody', 2009, null, 'Jaco Van Dormael', '7.7/10', 'IMDb', 'tt0485947', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTg4ODkzMDQ3Nl5BMl5BanBnXkFtZTgwNTEwMTkxMDE@._V1_QL75_UX420_.jpg', 'Mr. Nobody is a 2009 science fiction drama film written and directed by Jaco Van Dormael. An international co-production between Belgium, France, Germany, and Canada, it marks Van Dormael''s first English-language feature.', 'Последний смертный на Земле вспоминает сразу несколько альтернативных версий своей жизни, развившихся из одного детского выбора на вокзале.', 'https://www.imdb.com/title/tt0485947/', 'movie', 'Multi-timeline Sci-Fi Cult Classic', array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 118
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Whiplash')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Whiplash', 'Одержимость', 'Whiplash', 2014, null, 'Damien Chazelle', '8.5/10', 'IMDb', 'tt2582802', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMDFjOWFkYzktYzhhMC00NmYyLTkwY2EtYjViMDhmNzg0OGFkXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Whiplash is a 2014 American psychological drama film written and directed by Damien Chazelle, and starring Miles Teller, J. K. Simmons, and Paul Reiser. It focuses on an ambitious music student and aspiring jazz drummer (Teller), who is pushed to his limit by his abusive instructor (Simmons).', 'Амбициозный джазовый барабанщик попадает в оркестр гениального, но беспощадного дирижёра Флетчера. Цена величия — кровь и нервы.', 'https://www.imdb.com/title/tt2582802/', 'movie', '3 Oscars · J.K. Simmons', array[(cat_map ->> 'Classics')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid, (cat_map ->> 'Top Rated')::uuid], 119
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Gone Girl')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Gone Girl', 'Исчезнувшая', 'Gone Girl', 2014, null, 'David Fincher', '8.1/10', 'IMDb', 'tt2267998', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTk0MDQ3MzAzOV5BMl5BanBnXkFtZTgwNzU1NzE3MjE@._V1_QL75_UX420_.jpg', 'Gone Girl is a 2014 American psychological thriller film directed by David Fincher and written by Gillian Flynn, based on her 2012 novel. It stars Ben Affleck, Rosamund Pike, Neil Patrick Harris, Tyler Perry, and Carrie Coon in her film debut.', 'В день пятой годовщины свадьбы бесследно исчезает жена Ника Данна, и все улики подозрительно точно указывают на него самого.', 'https://www.imdb.com/title/tt2267998/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid], 120
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Taming of the Scoundrel')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Taming of the Scoundrel', 'Укрощение строптивого', 'Il bisbetico domato', 1980, null, 'Castellano & Pipolo', '7.6/10', 'IMDb', 'tt0080439', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZmE2MzlhZGMtNmMxOC00OWIyLWI0MmUtZjQ4ZGZiZWNmZGFlXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Taming of the Scoundrel is a 1980 Italian film directed by Castellano & Pipolo The plot is loosely inspired by William Shakespeare''s The Taming of the Shrew.', 'Харизматичный фермер-мизантроп Элия избегает женщин, пока в дождливую ночь на пороге его дома не появляется очаровательная Лиза.', 'https://www.imdb.com/title/tt0080439/', 'movie', null, array[(cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Nostalgia')::uuid], 121
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Green Mile')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Green Mile', 'Зелёная миля', 'The Green Mile', 1999, null, 'Frank Darabont', '8.6/10', 'IMDb', 'tt0120689', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTUxMzQyNjA5MF5BMl5BanBnXkFtZTYwOTU2NTY3._V1_QL75_UX420_.jpg', 'The Green Mile is a 1999 American epic fantasy drama film written and directed by Frank Darabont and based on the 1996 novel by Stephen King.', 'Надзиратель тюремного блока смертников сталкивается с необыкновенным заключённым Джоном Коффи, обладающим даром исцеления.', 'https://www.imdb.com/title/tt0120689/', 'movie', null, array[(cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Best Acting')::uuid], 122
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Green Book')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Green Book', 'Зелёная книга', 'Green Book', 2018, null, 'Peter Farrelly', '8.2/10', 'IMDb', 'tt6966692', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNDU5YTNmMmItN2QxNy00OGQ0LTg5MTctNzFmYjEzZjcwN2UwXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Green Book is a 2018 American comedy-drama film directed by Peter Farrelly. Starring Viggo Mortensen and Mahershala Ali, the biographical film is inspired by the true story of a 1962 tour of the Deep South by African-American pianist Don Shirley and Italian-American bouncer and later actor Frank "Tony Lip"…', 'Вышибала из Бронкса нанимается водителем к утончённому пианисту Дону Ширли в гастрольном туре по американскому Югу 1960-х.', 'https://www.imdb.com/title/tt6966692/', 'movie', null, array[(cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid], 123
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Boy in the Striped Pyjamas')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Boy in the Striped Pyjamas', 'Мальчик в полосатой пижаме', 'The Boy in the Striped Pyjamas', 2008, null, 'Mark Herman', '7.7/10', 'IMDb', 'tt0914798', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTMzMTc3MjA5NF5BMl5BanBnXkFtZTcwOTk3MDE5MQ@@._V1_QL75_UX420_.jpg', 'The Boy in the Striped Pyjamas is a 2008 Holocaust historical drama film written and directed by Mark Herman. It is based on the 2006 novel of the same name by John Boyne. Set in Nazi Germany, the film follows the son of a Schutzstaffel (SS) officer who befriends a Jewish prisoner of his age.', 'Трогательная и трагическая история дружбы двух восьмилетних мальчиков по разные стороны колючей проволоки во время Второй мировой.', 'https://www.imdb.com/title/tt0914798/', 'movie', null, array[(cat_map ->> 'Classics')::uuid], 124
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Shawshank Redemption')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Shawshank Redemption', 'Побег из Шоушенка', 'The Shawshank Redemption', 1994, null, 'Frank Darabont', '9.3/10', 'IMDb', 'tt0111161', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMDAyY2FhYjctNDc5OS00MDNlLThiMGUtY2UxYWVkNGY2ZjljXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Shawshank Redemption is a 1994 American drama film written and directed by Frank Darabont, based on the 1982 Stephen King novella Rita Hayworth and Shawshank Redemption.', 'Несправедливо осуждённый банкир Энди Дюфрейн за десятилетия в тюрьме сохраняет человечность, находит настоящего друга и готовит идеальный побег.', 'https://www.imdb.com/title/tt0111161/', 'movie', null, array[(cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Best Acting')::uuid], 125
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Ghost')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Ghost', 'Привидение', 'Ghost', 1990, null, 'Jerry Zucker', '7.1/10', 'IMDb', 'tt0099653', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZjkwOWM2MWMtMWE1YS00MTBlLTg1ODctYTI3M2I0NGIxMGYyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Ghost is a 1990 American supernatural romance film directed by Jerry Zucker, written by Bruce Joel Rubin, and starring Patrick Swayze, Demi Moore, Whoopi Goldberg, and Tony Goldwyn.', 'После трагической гибели Сэм остаётся на земле призраком, чтобы предупредить возлюбленную Молли о смертельной опасности.', 'https://www.imdb.com/title/tt0099653/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Nostalgia')::uuid], 126
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Shutter Island')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Shutter Island', 'Остров проклятых', 'Shutter Island', 2010, null, 'Martin Scorsese', '8.2/10', 'IMDb', 'tt1130884', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BN2FjNWExYzEtY2YzOC00YjNlLTllMTQtNmIwM2Q1YzBhOWM1XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Shutter Island is a 2010 American neo-noir psychological thriller film directed by Martin Scorsese. The screenplay was adapted by Laeta Kalogridis from the 2003 novel by Dennis Lehane. It follows Deputy U.S.', 'Двое судебных приставов прибывают на изолированный остров в клинику для душевнобольных преступников расследовать загадочное исчезновение пациентки.', 'https://www.imdb.com/title/tt1130884/', 'movie', null, array[(cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'DiCaprio')::uuid, (cat_map ->> 'Best Acting')::uuid], 127
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('A Cure for Wellness')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'A Cure for Wellness', 'Лекарство от здоровья', 'A Cure for Wellness', 2016, null, 'Gore Verbinski', '6.4/10', 'IMDb', 'tt4731136', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTg5Njg1MzIwNl5BMl5BanBnXkFtZTgwNDU1NjczMDI@._V1_QL75_UX420_.jpg', 'A Cure for Wellness is a 2016 psychological horror film directed by Gore Verbinski and written by Justin Haythe. Haythe and Verbinski were inspired by Thomas Mann''s 1924 novel The Magic Mountain while coming up with the idea for the film.', 'Молодой финансист едет в уединённый швейцарский спа-центр за директором компании и обнаруживает, что гости курорта никогда не уезжают.', 'https://www.imdb.com/title/tt4731136/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid], 128
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Interstate 60')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Interstate 60', 'Трасса 60', 'Interstate 60', 2002, null, 'Bob Gale', '7.5/10', 'IMDb', 'tt0165832', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BODczY2E0YzgtYzJhNS00ZjliLWFlZTMtMDU0OWYyMmY3ZTQ1XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Interstate 60 is a 2002 American independent road film written and directed by Bob Gale in his directorial debut. The film stars James Marsden, Gary Oldman, Amy Smart, Christopher Lloyd, Chris Cooper, Amy Jo Johnson, Art Evans, Ann-Margret and Kurt Russell, with a cameo by Michael J. Fox.', 'Нил Оливер отправляется в путешествие по несуществующему на картах шоссе, встречая загадочных попутчиков и исполнителя желаний.', 'https://www.imdb.com/title/tt0165832/', 'movie', null, array[(cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Nostalgia')::uuid], 129
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Sleepy Hollow')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Sleepy Hollow', 'Сонная Лощина', 'Sleepy Hollow', 1999, null, 'Tim Burton', '7.3/10', 'IMDb', 'tt0162661', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYWIwMTIxZTQtNDZhNS00ZDZlLTg5MTEtOTNkMmNjOGUzMTA1XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Sleepy Hollow is a 1999 supernatural horror film directed by Tim Burton from a screenplay by Andrew Kevin Walker.', 'Констебль Икабод Крейн расследует серию мистических убийств в туманном городке, где, по легендам, орудует Всадник без головы.', 'https://www.imdb.com/title/tt0162661/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Nostalgia')::uuid], 130
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Life Is Beautiful')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Life Is Beautiful', 'Жизнь прекрасна', 'La vita è bella', 1997, null, 'Roberto Benigni', '8.6/10', 'IMDb', 'tt0118799', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZTBhOGYzZjQtYzE0Mi00MGIwLWE0MWYtNzMxNTM2OTFkM2NjXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Life Is Beautiful is a 1997 Italian period comedy-drama film directed by and starring Roberto Benigni, who co-wrote the film with Vincenzo Cerami.', 'Неунывающий отец превращает пребывание в концлагере в придуманную игру, чтобы защитить маленького сына от ужасов реальности.', 'https://www.imdb.com/title/tt0118799/', 'movie', 'Cannes Grand Prix · 3 Oscars', array[(cat_map ->> 'Classics')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid, (cat_map ->> 'Best Acting')::uuid], 131
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Love, Rosie')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Love, Rosie', 'С любовью, Рози', 'Love, Rosie', 2014, null, 'Christian Ditter', '7.1/10', 'IMDb', 'tt1638002', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTk0Mzg1MTU1MF5BMl5BanBnXkFtZTgwMjU3ODI2MzE@._V1_QL75_UX420_.jpg', 'Love, Rosie is a 2014 romantic comedy-drama film directed by Christian Ditter from a screenplay by Juliette Towhidi, based on the 2004 novel Where Rainbows End by Irish author Cecelia Ahern.', 'Рози и Алекс дружат с детства, но обстоятельства, расстояния и несказанные слова годами испытывают их чувства.', 'https://www.imdb.com/title/tt1638002/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid], 132
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Best of Me')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Best of Me', 'Лучшее во мне', 'The Best of Me', 2014, null, 'Michael Hoffman', '6.7/10', 'IMDb', 'tt1972779', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMzQ5Njg3Njk5N15BMl5BanBnXkFtZTgwODIwODIxMjE@._V1_QL75_UX420_.jpg', 'The Best of Me is a 2014 American romantic drama film directed by Michael Hoffman and written by Will Fetters and J. Mills Goodloe, based on Nicholas Sparks'' 2011 novel. The film stars James Marsden and Michelle Monaghan with Luke Bracey and Liana Liberato.', 'Два бывших возлюбленных встречаются спустя двадцать лет в родном городе на похоронах общего наставника.', 'https://www.imdb.com/title/tt1972779/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid], 133
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Atonement')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Atonement', 'Искупление', 'Atonement', 2007, null, 'Joe Wright', '7.8/10', 'IMDb', 'tt0783233', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZmQ5ZjZlMzMtODA1ZS00NTNiLWIzOTYtOTQyYjQ2YWQxMTA1XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Atonement is a 2007 romantic war tragedy film directed by Joe Wright and starring James McAvoy, Keira Knightley, Saoirse Ronan, Romola Garai, and Vanessa Redgrave. It is based on the 2001 novel by Ian McEwan. The film chronicles a crime and its consequences over six decades, beginning in the 1930s.', 'Одна детская ложь в жаркий летний день 1935 года навсегда разрушает судьбы влюблённых и требует искупления длиною в жизнь.', 'https://www.imdb.com/title/tt0783233/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Classics')::uuid], 134
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('What the Day Owes the Night')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'What the Day Owes the Night', 'Это как день посреди ночи', 'Ce que le jour doit à la nuit', 2012, null, 'Alexandre Arcady', '7.8/10', 'IMDb', 'tt1934205', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNDc1ZDIzNDEtZjRhNC00ZGY2LWE3YjUtMDA2NGYwNDM2YjVhXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'What the Day Owes the Night is a 2012 French romantic drama film based on the novel of the same name by Yasmina Khadra. It was directed and produced by Alexandre Arcady, who also wrote the screenplay with Blandine Stintzy and Daniel Saint-Hamont.', 'Эпическая история взросления и запретной любви на фоне Алжира 1930–1960-х годов.', 'https://www.imdb.com/title/tt1934205/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid], 135
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Secret Scripture')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Secret Scripture', 'Скрижали судьбы', 'The Secret Scripture', 2016, null, 'Jim Sheridan', '6.7/10', 'IMDb', 'tt3344694', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BOTg1MTg2NDA3MF5BMl5BanBnXkFtZTgwOTM2NjE2MzI@._V1_QL75_UX420_.jpg', 'The Secret Scripture is a 2016 Irish film, directed by Jim Sheridan from a screenplay by Sheridan and Johnny Ferguson, which is based on the 2008 novel of the same name by Sebastian Barry. The film stars Vanessa Redgrave, Rooney Mara, Eric Bana, Theo James, Aidan Turner, and Jack Reynor.', 'Пожилая пациентка ирландской лечебницы десятилетиями записывала дневник о трагической любви на полях Библии.', 'https://www.imdb.com/title/tt3344694/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid], 136
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('(500) Days of Summer')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      '(500) Days of Summer', '500 дней лета', '(500) Days of Summer', 2009, null, 'Marc Webb', '7.6/10', 'IMDb', 'tt1022603', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTk5MjM4OTU1OV5BMl5BanBnXkFtZTcwODkzNDIzMw@@._V1_QL75_UX420_.jpg', '(500) Days of Summer is a 2009 American comedy-drama film directed by Marc Webb, written by Scott Neustadter and Michael H. Weber, and produced by Mark Waters.', 'Нелинейная история любви безнадёжного романтика Тома и девушки по имени Саммер, которая не верит в настоящую любовь.', 'https://www.imdb.com/title/tt1022603/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Comedy')::uuid], 137
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Story of Us')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Story of Us', 'История о нас', 'The Story of Us', 1999, null, 'Rob Reiner', '6.0/10', 'IMDb', 'tt0160916', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMmQ3ZTJhZmUtOThhOS00ZTA3LWFjY2YtNjJiMzk4MDVmMzM4XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Story of Us is a 1999 American romantic comedy-drama film directed by Rob Reiner, and starring Bruce Willis and Michelle Pfeiffer as a couple married for 15 years.', 'Бен и Кэти прожили в браке пятнадцать лет и пытаются понять, можно ли вернуть прежнюю искру, пока дети отдыхают в лагере.', 'https://www.imdb.com/title/tt0160916/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid], 138
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Hacksaw Ridge')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Hacksaw Ridge', 'По соображениям совести', 'Hacksaw Ridge', 2016, null, 'Mel Gibson', '8.1/10', 'IMDb', 'tt2119532', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjQ1NjM3MTUxNV5BMl5BanBnXkFtZTgwMDc5MTY5OTE@._V1_QL75_UX420_.jpg', 'Hacksaw Ridge is a 2016 epic biographical war film directed by Mel Gibson, and starring Andrew Garfield as Desmond Doss, an American combat medic in World War II who, as a Seventh-day Adventist, refused to use a weapon of any kind; Doss became the first conscientious objector to be awarded the Medal of…', 'Реальная история армейского медика Десмонда Досса, который отказался брать в руки оружие и спас 75 раненых солдат на Окинаве.', 'https://www.imdb.com/title/tt2119532/', 'movie', null, array[(cat_map ->> 'Classics')::uuid], 139
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Back to the Future')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Back to the Future', 'Назад в будущее', 'Back to the Future', 1985, null, 'Robert Zemeckis', '8.5/10', 'IMDb', 'tt0088763', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZmM3ZjE0NzctNjBiOC00MDZmLTgzMTUtNGVlOWFlOTNiZDJiXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Back to the Future is a 1985 American science fiction film directed by Robert Zemeckis and written by Zemeckis and Bob Gale. It stars Michael J. Fox, Christopher Lloyd, Lea Thompson, Crispin Glover, and Thomas F. Wilson.', 'Подросток Марти Макфлай на машине времени DeLorean попадает в 1955 год и должен сделать так, чтобы его родители влюбились друг в друга.', 'https://www.imdb.com/title/tt0088763/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Nostalgia')::uuid], 140
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Illusionist')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Illusionist', 'Иллюзионист', 'The Illusionist', 2006, null, 'Neil Burger', '7.5/10', 'IMDb', 'tt0443543', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNzNmYmI4YWMtMGFkOS00ODVkLTg3MTEtOTExNDg3ZjQ0MGM3XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Illusionist is a 2006 American romantic mystery film written and directed by Neil Burger and starring Edward Norton, Paul Giamatti, and Jessica Biel.', 'В Вене начала XX века таинственный фокусник Эйзенхайм использует своё искусство, чтобы вернуть возлюбленную, обручённую с кронпринцем.', 'https://www.imdb.com/title/tt0443543/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid], 141
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('American Psycho')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'American Psycho', 'Американский психопат', 'American Psycho', 2000, null, 'Mary Harron', '7.6/10', 'IMDb', 'tt0144084', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNzBjM2I5ZjUtNmIzNy00OGNkLWIwZDMtOTAwYWUwMzA2YjdlXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'American Psycho is a 2000 horror comedy film directed by Mary Harron, who co-wrote the screenplay with Guinevere Turner. Based on the 1991 novel by Bret Easton Ellis, it stars Christian Bale as Patrick Bateman, a wealthy New York City investment banker who leads a double life as a serial killer.', 'Днём Патрик Бэйтман — образцовый инвестбанкир с Уолл-стрит, одержимый визитками и уходом за собой, а ночью — пугающая сатира на общество потребления.', 'https://www.imdb.com/title/tt0144084/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 142
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Men in Black')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Men in Black', 'Люди в чёрном', 'Men in Black', 1997, null, 'Barry Sonnenfeld', '7.3/10', 'IMDb', 'tt0119654', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZmQ0YTdhYzEtMjIxZC00MGFiLTlmNjktZmFlOWE2M2QxOTRhXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Men in Black is a 1997 American science fiction action comedy film directed by Barry Sonnenfeld and written by Ed Solomon, based on the Marvel Comics series The Men in Black by Lowell Cunningham.', 'Тайное агентство контролирует инопланетян, живущих на Земле инкогнито. Ветеран Кей берёт в напарники дерзкого новичка Джея.', 'https://www.imdb.com/title/tt0119654/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Nostalgia')::uuid], 143
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Mad Max: Fury Road')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Mad Max: Fury Road', 'Безумный Макс: Дорога ярости', 'Mad Max: Fury Road', 2015, null, 'George Miller', '8.1/10', 'IMDb', 'tt1392190', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZDRkODJhOTgtOTc1OC00NTgzLTk4NjItNDgxZDY4YjlmNDY2XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Mad Max: Fury Road is a 2015 Australian action film co-written, co-produced and directed by George Miller, who collaborated with Brendan McCarthy and Nico Lathouris on the screenplay.', 'Безостановочная постапокалиптическая погоня через выжженную пустыню, где Макс и Фуриоса бросают вызов тирану Несмертному Джо.', 'https://www.imdb.com/title/tt1392190/', 'movie', null, array[(cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid], 144
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Maleficent')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Maleficent', 'Малефисента', 'Maleficent', 2014, null, 'Robert Stromberg', '6.9/10', 'IMDb', 'tt1587310', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjAwMzAzMzExOF5BMl5BanBnXkFtZTgwOTcwMDA5MTE@._V1_QL75_UX420_.jpg', 'Maleficent is a 2014 American fantasy film starring Angelina Jolie as the title character in a live-action retelling of her villainous role in Walt Disney''s 1959 animated film Sleeping Beauty, itself an adaptation of the 1697 fairy tale.', 'Переосмысление классической диснеевской сказки глазами могущественной феи, предавшейся мести после жестокого предательства.', 'https://www.imdb.com/title/tt1587310/', 'movie', null, array[(cat_map ->> 'Nostalgia')::uuid, (cat_map ->> 'Animation & Disney')::uuid], 145
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Gentlemen')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Gentlemen', 'Джентльмены', 'The Gentlemen', 2019, null, 'Guy Ritchie', '7.8/10', 'IMDb', 'tt8367814', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjE2ZjQ4ZGMtZjFhMi00NmI5LTliNjEtODczMWMxNjliZjgxXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Gentlemen is a 2019 crime comedy film, directed and produced by Guy Ritchie, co-written with Marn Davies and Ivan Atkinson.', 'Криминальная комедия Гая Ричи о том, как попытка продать прибыльную лондонскую империю запускает цепь хитроумных интриг.', 'https://www.imdb.com/title/tt8367814/', 'movie', null, array[(cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Comedy')::uuid], 146
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Spy Kids')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Spy Kids', 'Дети шпионов', 'Spy Kids', 2001, null, 'Robert Rodriguez', '5.7/10', 'IMDb', 'tt0227538', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZTQyNDA0ZDctZjFkMC00NDA1LWI3Y2QtOWY5OWE0NTQ2YzJjXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Spy Kids is a 2001 American spy action comedy film written and directed by Robert Rodriguez. The film stars Alexa Vega, Daryl Sabara, Antonio Banderas, Carla Gugino, Alan Cumming, Teri Hatcher, Cheech Marin, Danny Trejo, Robert Patrick and Tony Shalhoub.', 'Кармен и Джуни узнают, что их родители — легендарные суперагенты, и отправляются спасать их с помощью шпионских гаджетов.', 'https://www.imdb.com/title/tt0227538/', 'movie', null, array[(cat_map ->> 'Nostalgia')::uuid], 147
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Ghostbusters')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Ghostbusters', 'Охотники за привидениями (старые)', 'Ghostbusters', 1984, null, 'Ivan Reitman', '7.8/10', 'IMDb', 'tt0087332', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYWE0YzYxNDUtMjk2ZC00NTEyLWE1MjktNzFkMjdjOWEwNTcyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Ghostbusters is a 1984 American supernatural comedy film directed by Ivan Reitman and written by Dan Aykroyd and Harold Ramis. It stars Bill Murray, Aykroyd, and Ramis as Peter Venkman, Ray Stantz, and Egon Spengler, three eccentric parapsychologists who start a ghost-catching business in New York City.', 'Четверо учёных-парапсихологов открывают в Нью-Йорке фирму по отлову призраков как раз перед пришествием древнего божества.', 'https://www.imdb.com/title/tt0087332/', 'movie', null, array[(cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Nostalgia')::uuid], 148
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Sully')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Sully', 'Чудо на Гудзоне', 'Sully', 2016, null, 'Clint Eastwood', '7.4/10', 'IMDb', 'tt3263904', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYzM5ODA5MDItZGM4MS00YmQ3LTkxMDUtMDY2NjcyM2RmYzlkXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Sully is a 2016 American biographical film directed by Clint Eastwood and written by Todd Komarnicki, based on the 2009 autobiography Highest Duty by Chesley "Sully" Sullenberger and Jeffrey Skiles.', 'История капитана Чесли Салленбергера, посадившего аварийный лайнер со 155 пассажирами на ледяные воды реки Гудзон.', 'https://www.imdb.com/title/tt3263904/', 'movie', null, array[(cat_map ->> 'Classics')::uuid], 149
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Intouchables')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Intouchables', '1+1', 'Intouchables', 2011, null, 'Olivier Nakache & Éric Toledano', '8.5/10', 'IMDb', 'tt1675434', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTYxNDA3MDQwNl5BMl5BanBnXkFtZTcwNTU4Mzc1Nw@@._V1_QL75_UX420_.jpg', 'The Intouchables, also known as Untouchable in the UK, Ireland, and Scandinavia, and 1+1 in Eastern Europe, is a 2011 French buddy comedy-drama film written and directed by Éric Toledano and Olivier Nakache. It stars François Cluzet and Omar Sy.', 'Тёплая французская трагикомедия о неожиданной дружбе парализованного аристократа Филиппа и его жизнерадостного помощника Дрисса.', 'https://www.imdb.com/title/tt1675434/', 'movie', null, array[(cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Classics')::uuid], 150
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Lord of the Rings: The Return of the King')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Lord of the Rings: The Return of the King', 'Властелин колец: Возвращение короля', 'The Lord of the Rings: The Return of the King', 2003, null, 'Peter Jackson', '9.0/10', 'IMDb', 'tt0167260', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTZkMjBjNWMtZGI5OC00MGU0LTk4ZTItODg2NWM3NTVmNWQ4XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Lord of the Rings: The Return of the King is a 2003 epic fantasy film directed by Peter Jackson from a screenplay he wrote with Fran Walsh and Philippa Boyens. It is based on 1955''s The Return of the King, the third volume of the novel The Lord of the Rings by J. R. R. Tolkien.', 'Финальная битва за Средиземье: пока Арагорн ведёт войска к Чёрным вратам, Фродо и Сэм приближаются к Роковой горе.', 'https://www.imdb.com/title/tt0167260/', 'movie', '11 Oscars including Best Picture', array[(cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Oscar Winners')::uuid], 151
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Lord of the Rings: The Fellowship of the Ring')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Lord of the Rings: The Fellowship of the Ring', 'Властелин колец: Братство Кольца', 'The Lord of the Rings: The Fellowship of the Ring', 2001, null, 'Peter Jackson', '8.9/10', 'IMDb', 'tt0120737', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNzIxMDQ2YTctNDY4MC00ZTRhLTk4ODQtMTVlOWY4NTdiYmMwXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Lord of the Rings: The Fellowship of the Ring is a 2001 epic fantasy film directed by Peter Jackson from a screenplay by Fran Walsh, Philippa Boyens, and Jackson. It is based on J. R. R. Tolkien''s 1954 The Fellowship of the Ring, the first volume of the novel The Lord of the Rings.', 'Хоббит Фродо Бэггинс и восемь спутников отправляются в опасное путешествие, чтобы уничтожить Кольцо Всевластия.', 'https://www.imdb.com/title/tt0120737/', 'movie', null, array[(cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Nostalgia')::uuid, (cat_map ->> 'Oscar Winners')::uuid], 152
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Wolf of Wall Street')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Wolf of Wall Street', 'Волк с Уолл-стрит', 'The Wolf of Wall Street', 2013, null, 'Martin Scorsese', '8.2/10', 'IMDb', 'tt0993846', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjIxMjgxNTk0MF5BMl5BanBnXkFtZTgwNjIyOTg2MDE@._V1_QL75_UX420_.jpg', 'The Wolf of Wall Street is a 2013 American biographical film co-produced and directed by Martin Scorsese, written by Terence Winter, and based on Jordan Belfort''s 2007 memoir.', 'Безумная история головокружительного богатства, афер и падения нью-йоркского брокера Джордана Белфорта.', 'https://www.imdb.com/title/tt0993846/', 'movie', null, array[(cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'DiCaprio')::uuid, (cat_map ->> 'Best Acting')::uuid], 153
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Pirates of the Caribbean: The Curse of the Black Pearl')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Pirates of the Caribbean: The Curse of the Black Pearl', 'Пираты Карибского моря', 'Pirates of the Caribbean', 2003, null, 'Gore Verbinski', '8.1/10', 'IMDb', 'tt0325980', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNDhlMzEyNzItMTA5Mi00YWRhLThlNTktYTQyMTA0MDIyNDEyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Pirates of the Caribbean: The Curse of the Black Pearl is a 2003 American swashbuckler film directed by Gore Verbinski.', 'Эксцентричный капитан Джек Воробей и кузнец Уилл Тёрнер пускаются в погоню за проклятым кораблём «Чёрная жемчужина».', 'https://www.imdb.com/title/tt0325980/', 'movie', null, array[(cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Nostalgia')::uuid], 154
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Avatar')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Avatar', 'Аватар', 'Avatar', 2009, null, 'James Cameron', '7.9/10', 'IMDb', 'tt0499549', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMDEzMmQwZjctZWU2My00MWNlLWE0NjItMDJlYTRlNGJiZjcyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Avatar is a 2009 epic science fiction film written and directed by James Cameron. It features an ensemble cast including Sam Worthington, Zoe Saldaña, Stephen Lang, Michelle Rodriguez, and Sigourney Weaver. It is the first installment in the Avatar film series.', 'Бывший морпех Джейк Салли участвует в программе «Аватар» на далёкой планете Пандора и оказывается перед сложнейшим выбором.', 'https://www.imdb.com/title/tt0499549/', 'movie', null, array[(cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid], 155
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Deadpool')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Deadpool', 'Дэдпул', 'Deadpool', 2016, null, 'Tim Miller', '8.0/10', 'IMDb', 'tt1431045', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNzY3ZWU5NGQtOTViNC00ZWVmLTliNjAtNzViNzlkZWQ4YzQ4XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Deadpool is a 2016 American superhero film based on the Marvel Comics character Wade Wilson / Deadpool. Directed by Tim Miller, in his feature directorial debut, and written by Rhett Reese and Paul Wernick, it is a spin-off of the X-Men film series and its overall eighth installment.', 'Болтливый наёмник Уэйд Уилсон обретает невероятную регенерацию и ломает четвёртую стену в поисках человека, искалечившего его жизнь.', 'https://www.imdb.com/title/tt1431045/', 'movie', null, array[(cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Comedy')::uuid], 156
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('The Batman')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'The Batman', 'Бэтмен', 'The Batman', 2022, null, 'Matt Reeves', '7.8/10', 'IMDb', 'tt1877830', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMmU5NGJlMzAtMGNmOC00YjJjLTgyMzUtNjAyYmE4Njg5YWMyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'The Batman is a 2022 American superhero film directed by Matt Reeves from a screenplay he wrote with Peter Craig. Based on the DC Comics character Batman, it is a reboot of the Batman film franchise.', 'Нуарный детектив о втором годе борьбы Брюса Уэйна с коррупцией Готэма и зловещими загадками Риддлера.', 'https://www.imdb.com/title/tt1877830/', 'movie', null, array[(cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 157
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Transformers')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Transformers', 'Трансформеры', 'Transformers', 2007, null, 'Michael Bay', '7.1/10', 'IMDb', 'tt0418279', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZjM3ZDA2YmItMzhiMi00ZGI3LTg3ZGQtOTk3Nzk0MDY0ZDZhXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Transformers is a 2007 American science fiction action film based on Hasbro''s Transformers toy line. Directed by Michael Bay from a screenplay by Roberto Orci and Alex Kurtzman, it is the first installment in the Transformers film series.', 'Обычный подросток покупает первую машину и внезапно оказывается в центре межгалактической войны Автоботов и Десептиконов.', 'https://www.imdb.com/title/tt0418279/', 'movie', null, array[(cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Nostalgia')::uuid], 158
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('50 First Dates')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      '50 First Dates', '50 первых поцелуев', '50 First Dates', 2004, null, 'Peter Segal', '6.8/10', 'IMDb', 'tt0343660', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjAwMzc4MDgxNF5BMl5BanBnXkFtZTYwNjUwMzE3._V1_QL75_UX420_.jpg', '50 First Dates is a 2004 American romantic comedy film directed by Peter Segal and starring Adam Sandler and Drew Barrymore, with Rob Schneider, Sean Astin, Lusia Strus, Blake Clark, and Dan Aykroyd in supporting roles.', 'Генри влюбляется в Люси, но каждое утро девушка теряет память о прошедшем дне — и ему приходится влюблять её в себя заново.', 'https://www.imdb.com/title/tt0343660/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Nostalgia')::uuid], 159
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Groundhog Day')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Groundhog Day', 'День сурка', 'Groundhog Day', 1993, null, 'Harold Ramis', '8.0/10', 'IMDb', 'tt0107048', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BOWE3MjQ3ZDAtNDQ2MC00YjBjLTk0ZWYtNjQ0YzQ4YWE3YTEyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Groundhog Day is a 1993 American fantasy romantic comedy film directed by Harold Ramis, who co-wrote the screenplay with Danny Rubin.', 'Циничный телеведущий застревает во временной петле 2 февраля в маленьком городке, пока не научится жить по-настоящему.', 'https://www.imdb.com/title/tt0107048/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Classics')::uuid], 160
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('About Time')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'About Time', 'Бойфренд из будущего', 'About Time', 2013, null, 'Richard Curtis', '7.8/10', 'IMDb', 'tt2194499', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTA1ODUzMDA3NzFeQTJeQWpwZ15BbWU3MDgxMTYxNTk@._V1_QL75_UX420_.jpg', 'About Time is a 2013 romantic fantasy comedy-drama film written and directed by Richard Curtis, and starring Domhnall Gleeson, Rachel McAdams, and Bill Nighy.', 'В 21 год Тим узнаёт, что мужчины в его семье умеют путешествовать в собственное прошлое — и решает использовать дар ради любви и семьи.', 'https://www.imdb.com/title/tt2194499/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid], 161
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Ruby Sparks')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Ruby Sparks', 'Руби Спаркс', 'Ruby Sparks', 2012, null, 'Jonathan Dayton & Valerie Faris', '7.2/10', 'IMDb', 'tt1839492', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjE2OTM5OTUyOF5BMl5BanBnXkFtZTcwODI4Nzg3Nw@@._V1_QL75_UX420_.jpg', 'Ruby Sparks is a 2012 American romantic comedy film written by Zoe Kazan and directed by Jonathan Dayton and Valerie Faris.', 'Молодой писатель в творческом кризисе придумывает идеальную девушку — и однажды утром она буквально оживает у него на кухне.', 'https://www.imdb.com/title/tt1839492/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 162
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Begin Again')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Begin Again', 'Хоть раз в жизни', 'Begin Again', 2013, null, 'John Carney', '7.4/10', 'IMDb', 'tt1980929', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNjAxMTI4MTgzMV5BMl5BanBnXkFtZTgwOTAwODEwMjE@._V1_QL75_UX420_.jpg', 'Begin Again is a 2013 American musical comedy-drama film written and directed by John Carney, and starring Keira Knightley and Mark Ruffalo.', 'Бывший музыкальный продюсер и талантливая певица случайно встречаются в баре и решают записать альбом прямо на улицах Нью-Йорка.', 'https://www.imdb.com/title/tt1980929/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid], 163
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Past Lives')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Past Lives', 'Прошлые жизни', 'Past Lives', 2023, null, 'Celine Song', '7.8/10', 'IMDb', 'tt13238346', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYjQyMTNhNjUtN2VmYy00NWRhLTkwOTctMGVmNTBmNDIxYjZhXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Past Lives is a 2023 romantic drama film written and directed by Celine Song in her feature directorial debut. Starring Greta Lee, Teo Yoo, and John Magaro, it follows two childhood friends over the course of 24 years while they contemplate the nature of their relationship as they grow apart, living…', 'Тонкая, пронзительная драма Селин Сон о двух друзьях детства из Сеула, чьи пути вновь пересекаются в Нью-Йорке спустя двадцать лет.', 'https://www.imdb.com/title/tt13238346/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 164
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Love')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Love', 'Любовь (Гаспар Ноэ)', 'Love', 2015, null, 'Gaspar Noé', '6.1/10', 'IMDb', 'tt3774694', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNDg1MTg0ZDgtZTM5Ny00OTFmLWE1OWItNTAzZDgxOWU1YTA2XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Love is a 2015 French erotic drama art film written and directed by Gaspar Noé. The film marked Noé''s fourth directorial venture after a gap of six years. It had its premiere at the 2015 Cannes Film Festival and was released in 3D. The film is notable for its unsimulated sex scenes.', 'Откровенный и визуально гипнотический фильм Гаспара Ноэ о страсти, ревности и воспоминаниях о потерянной любви в Париже.', 'https://www.imdb.com/title/tt3774694/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid], 165
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('I Origins')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'I Origins', 'Я — начало', 'I Origins', 2014, null, 'Mike Cahill', '7.3/10', 'IMDb', 'tt2884206', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTQ0MTAwMDI1OF5BMl5BanBnXkFtZTgwNjUwMTA2MTE@._V1_QL75_UX420_.jpg', 'I Origins is a 2014 American science fiction romantic drama film written and directed by Mike Cahill. The independent production premiered at the 2014 Sundance Film Festival on January 18, 2014. It is distributed by Fox Searchlight Pictures, and opened in limited release on July 18, 2014.', 'Молекулярный биолог, изучающий эволюцию человеческого глаза, совершает открытие, ставящее под сомнение грань между наукой и верой.', 'https://www.imdb.com/title/tt2884206/', 'movie', null, array[(cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Rare & Cult')::uuid], 166
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Forrest Gump')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Forrest Gump', 'Форрест Гамп', 'Forrest Gump', 1994, null, 'Robert Zemeckis', '8.8/10', 'IMDb', 'tt0109830', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNDYwNzVjMTItZmU5YS00YjQ5LTljYjgtMjY2NDVmYWMyNWFmXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Forrest Gump is a 1994 American comedy-drama film directed by Robert Zemeckis. An adaptation of the 1986 novel of the same name by Winston Groom, the film''s screenplay was written by Eric Roth.', 'Добродушный Форрест с открытым сердцем проходит сквозь ключевые события истории XX века, не теряя верности своей главной любви.', 'https://www.imdb.com/title/tt0109830/', 'movie', '6 Oscars · Tom Hanks', array[(cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Oscar Winners')::uuid, (cat_map ->> 'Best Acting')::uuid], 167
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Only Lovers Left Alive')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Only Lovers Left Alive', 'Выживут только любовники', 'Only Lovers Left Alive', 2013, null, 'Jim Jarmusch', '7.2/10', 'IMDb', 'tt1714915', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTY0NTQ1NjA0OV5BMl5BanBnXkFtZTgwMDg5NjkzMTE@._V1_QL75_UX420_.jpg', 'Only Lovers Left Alive is a 2013 Gothic fantasy drama film written and directed by Jim Jarmusch, starring Tilda Swinton, Tom Hiddleston, Mia Wasikowska, Anton Yelchin, Jeffrey Wright, Slimane Dazi and John Hurt.', 'Атмосферная ночная элегия Джима Джармуша о паре утончённых вампиров-интеллектуалов, живущих между Детройтом и Танжером.', 'https://www.imdb.com/title/tt1714915/', 'movie', null, array[(cat_map ->> 'Rare & Cult')::uuid, (cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Jim Jarmusch')::uuid, (cat_map ->> 'Cannes & Arthouse')::uuid], 168
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Black Mirror: Be Right Back')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Black Mirror: Be Right Back', 'Чёрное зеркало: Скоро вернусь', 'Black Mirror: Be Right Back', 2013, 60, 'Charlie Brooker (Creator)', '7.9/10', 'IMDb', 'tt2290780', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMDkzYjc1MGYtZGJiYy00NDAxLWI1MjAtNDcxMjkwOGJkOTE5XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'When a man named Ash dies, his girlfriend Martha is grief-stricken... until a friend directs her to a service that can create an AI programmed with Ash''s online personality. Eventually the software offers Martha a new improvement: a physical body for it to occupy.', 'После гибели партнёра Марта подключает сервис, воссоздающий его личность и голос на основе переписок и соцсетей.', 'https://www.imdb.com/title/tt2290780/', 'episode', null, array[(cat_map ->> 'Black Mirror')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid], 169
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Black Mirror: Hotel Reverie')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Black Mirror: Hotel Reverie', 'Чёрное зеркало: Отель «Ревери»', 'Black Mirror: Hotel Reverie', 2025, 77, 'Charlie Brooker (Creator)', '9.2/10', 'IMDb', 'tt31215621', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYWJiZWUxNzEtMmIxOC00YTY5LTkwYjMtNTRmMTMxM2JmMDc5XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'A high-tech, unusually immersive remake of a vintage British film sends Hollywood A-list star Brandy Friday into another dimension, where she must stick to the script if she ever wants to make it home.', 'Голливудская актриса с помощью ИИ-ремейка буквально переносится внутрь классического чёрно-белого фильма 1940-х.', 'https://www.imdb.com/title/tt31215621/', 'episode', null, array[(cat_map ->> 'Black Mirror')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid], 170
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Black Mirror: White Christmas')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Black Mirror: White Christmas', 'Чёрное зеркало: Белое Рождество', 'Black Mirror: White Christmas', 2014, 60, 'Charlie Brooker (Creator)', '9.1/10', 'IMDb', 'tt3973198', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMmY1YTVlZWItZDZiYS00OTNjLTg5NmMtZTc1YjFlN2Q2NTdiXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Three interconnected tales of technology run amok play out during the Christmas season as two men in a remote snowy outpost share unsettling stories of their past.', 'Двое мужчин в заснеженной хижине рассказывают друг другу три переплетающиеся истории о цифровых копиях сознания и «блокировке» в реальной жизни.', 'https://www.imdb.com/title/tt3973198/', 'episode', null, array[(cat_map ->> 'Black Mirror')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 171
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Black Mirror: Fifteen Million Merits')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Black Mirror: Fifteen Million Merits', 'Чёрное зеркало: 15 миллионов заслуг', 'Black Mirror: Fifteen Million Merits', 2011, 90, 'Charlie Brooker (Creator)', '8.0/10', 'IMDb', 'tt2089049', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMzhiMGMwZDUtYzU1NS00YjQ4LWJkMWYtYmU5MjkyYThlNDliXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'In the near future, everyone is confined to a life of strange physical drudgery. The only way to escape is to enter the ''Hot Shot'' talent show and pray you can impress the judges.', 'В мире, где люди крутят велотренажёры ради виртуальной валюты и смотрят бесконечную рекламу, единственный шанс вырваться — шоу талантов.', 'https://www.imdb.com/title/tt2089049/', 'episode', null, array[(cat_map ->> 'Black Mirror')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid], 172
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Black Mirror: Hang the DJ')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Black Mirror: Hang the DJ', 'Чёрное зеркало: Повесь диджея', 'Black Mirror: Hang the DJ', 2017, 52, 'Charlie Brooker (Creator)', '8.7/10', 'IMDb', 'tt5710978', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMmE5NWY0ZGYtOThlYy00ZmM3LWI1NGItZTIxMTY2OTQyOTJiXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Paired up by a dating program that puts an expiration date on all relationships, Frank and Amy soon begin to question the system''s logic.', 'Алгоритм знакомств заранее определяет срок каждых отношений, но Фрэнк и Эми решают взбунтоваться против системы.', 'https://www.imdb.com/title/tt5710978/', 'episode', null, array[(cat_map ->> 'Black Mirror')::uuid, (cat_map ->> 'Romance & Drama')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid], 173
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Black Mirror: The Entire History of You')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Black Mirror: The Entire History of You', 'Чёрное зеркало: Всё о тебе', 'Black Mirror: The Entire History of You', 2011, 60, 'Charlie Brooker (Creator)', '8.5/10', 'IMDb', 'tt2089050', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYjhiODk5ZmUtOGUxMy00MDJkLWJkZDQtNDI3OGJlZDU1MDk1XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'A jealous husband, Liam Foxwell, suspects that his wife was involved with another man. Thanks to an implant that lets anyone play memories back as long and as often as they want, he sets out to confirm his suspicions.', 'У каждого человека вживлён чип, записывающий всё увиденное и услышанное — идеальный инструмент для одержимой ревности.', 'https://www.imdb.com/title/tt2089050/', 'episode', null, array[(cat_map ->> 'Black Mirror')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 174
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Black Mirror: Common People')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Black Mirror: Common People', 'Чёрное зеркало: Обычные люди', 'Black Mirror: Common People', 2025, 57, 'Charlie Brooker (Creator)', '7.4/10', 'IMDb', 'tt30217222', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMzgwOGIxMjgtZGRhZS00ZjUxLThiYmYtYzdiOGYxZjM4YmQwXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'When a medical emergency leaves schoolteacher Amanda fighting for her life, her desperate husband Mike signs her up for Rivermind, a high-tech system that will keep her alive.', 'Спасительная медицинская подписка на облачный нейроинтерфейс постепенно превращает жизнь обычной пары в кошмар с тарифами и рекламой.', 'https://www.imdb.com/title/tt30217222/', 'episode', null, array[(cat_map ->> 'Black Mirror')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid], 175
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Black Mirror: Eulogy')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Black Mirror: Eulogy', 'Чёрное зеркало: Скорбь (Eulogy)', 'Black Mirror: Eulogy', 2025, 47, 'Charlie Brooker (Creator)', '8.2/10', 'TVMaze', 'tt31215617', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMmFjODA5OWEtZmE4MS00ZTgwLTk3YzQtZGM1OTUxYzE3NGZhXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'An isolated man is introduced to a groundbreaking system that allows its users to literally step inside old photographs — stirring powerful emotions in the process.', 'Технология позволяет одинокому мужчине буквально шагнуть внутрь старых фотографий, чтобы восстановить память о прошлой любви.', 'https://www.imdb.com/title/tt31215617/', 'episode', null, array[(cat_map ->> 'Black Mirror')::uuid, (cat_map ->> 'Romance & Drama')::uuid], 176
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Black Mirror: Beyond the Sea')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Black Mirror: Beyond the Sea', 'Чёрное зеркало: За морем', 'Black Mirror: Beyond the Sea', 2023, 80, 'Charlie Brooker (Creator)', '7.4/10', 'IMDb', 'tt27731623', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMjg5ZDM4MzQtMzMwYS00NmFmLTkzNGYtYjA1ZDZkZTc4YTA1XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'In an alternative 1969, two men on a perilous high-tech mission wrestle with the consequences of an unimaginable tragedy.', 'В альтернативном 1969 году два астронавта на орбите переносят сознание в механические копии на Земле, пока трагедия не меняет их договор.', 'https://www.imdb.com/title/tt27731623/', 'episode', null, array[(cat_map ->> 'Black Mirror')::uuid, (cat_map ->> 'Sci-Fi & Mind-Bending')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 177
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Black Mirror: Nosedive')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Black Mirror: Nosedive', 'Чёрное зеркало: Нырок', 'Black Mirror: Nosedive', 2016, 63, 'Charlie Brooker (Creator)', '8.3/10', 'IMDb', 'tt5497778', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMWJiNTI0NWUtMTUzOS00NGIzLWIzZWUtODBlMTk0NmZiOWI3XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'A woman desperate to boost her social media score hits the jackpot when she''s invited to a swanky wedding. But the trip doesn''t go as planned.', 'В обществе, где всё зависит от пятизвёздочного социального рейтинга, одна неудачная поездка на свадьбу запускает стремительное падение.', 'https://www.imdb.com/title/tt5497778/', 'episode', null, array[(cat_map ->> 'Black Mirror')::uuid, (cat_map ->> 'Comedy')::uuid], 178
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Black Mirror: Black Museum')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Black Mirror: Black Museum', 'Чёрное зеркало: Чёрный музей', 'Black Mirror: Black Museum', 2017, 69, 'Charlie Brooker (Creator)', '8.6/10', 'IMDb', 'tt5058700', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BNDIxNjE0OTcwNF5BMl5BanBnXkFtZTgwMzkyNzgyNDM@._V1_QL75_UX420_.jpg', 'On a dusty stretch of highway, a traveler stumbles across a museum that boasts rare criminal artifacts -- and a disturbing main attraction.', 'Девушка заходит в придорожный музей мрачных технологических артефактов, владелец которого делится жуткими историями их создания.', 'https://www.imdb.com/title/tt5058700/', 'episode', null, array[(cat_map ->> 'Black Mirror')::uuid, (cat_map ->> 'Thriller & Crime')::uuid], 179
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Se7en')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Se7en', 'Семь', 'Se7en', 1995, null, 'David Fincher', '8.6/10', 'IMDb', 'tt0114369', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BY2IzNzMxZjctZjUxZi00YzAxLTk3ZjMtODFjODdhMDU5NDM1XkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Seven is a 1995 American crime thriller film directed by David Fincher and written by Andrew Kevin Walker. It stars Brad Pitt and Morgan Freeman, with Gwyneth Paltrow and John C. McGinley in supporting roles.', 'Два детектива — опытный ветеран и импульсивный новичок — идут по следу расчётливого убийцы, вдохновляющегося семью смертными грехами.', 'https://www.imdb.com/title/tt0114369/', 'movie', null, array[(cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Thriller & Crime')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'Best Acting')::uuid], 180
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Clerks')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Clerks', 'Клерки', 'Clerks', 1994, null, 'Kevin Smith', '7.7/10', 'IMDb', 'tt0109445', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BYzcwZTU5NzMtMGIxYi00NjRhLThkYTItNjhlYWQ0MjdhYWFmXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Clerks is a 1994 American independent black-and-white comedy film written, produced, co-edited and directed by Kevin Smith in his debut.', 'Один абсурдный день из жизни продавца мини-маркета Данте и его циничного друга Рэндала из соседнего видеопроката.', 'https://www.imdb.com/title/tt0109445/', 'movie', null, array[(cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Nostalgia')::uuid], 181
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Jay and Silent Bob Strike Back')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Jay and Silent Bob Strike Back', 'Джей и Молчаливый Боб наносят ответный удар', 'Jay and Silent Bob Strike Back', 2001, null, 'Kevin Smith', '6.8/10', 'IMDb', 'tt0261392', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BZjAxZDU1YjYtOGJjZC00NjQ2LWFhNjEtZGVhZDZhYTlhMzUyXkEyXkFqcGc@._V1_QL75_UX420_.jpg', 'Jay and Silent Bob Strike Back is a 2001 American satirical stoner buddy action comedy film written, co-edited, and directed by Kevin Smith.', 'Узнав, что в Голливуде снимают фильм про их альтер-эго без их согласия, двое бездельников отправляются сорвать съёмки.', 'https://www.imdb.com/title/tt0261392/', 'movie', null, array[(cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Nostalgia')::uuid], 182
    );
  end if;
  if not exists (select 1 from public.movies where lower(title) = lower('Catch Me If You Can')) then
    insert into public.movies (
      title, title_ru, original_title, year, runtime_minutes, director,
      external_rating, external_rating_source, imdb_id, genres, poster_url,
      description, description_ru, external_url, media_type, note, category_ids, manual_order
    ) values (
      'Catch Me If You Can', 'Поймай меня, если сможешь', 'Catch Me If You Can', 2002, null, 'Steven Spielberg', '8.1/10', 'IMDb', 'tt0264464', '{}'::text[], 'https://m.media-amazon.com/images/M/MV5BMTY5MzYzNjc5NV5BMl5BanBnXkFtZTYwNTUyNTc2._V1_QL75_UX420_.jpg', 'Catch Me If You Can is a 2002 American biographical black comedy crime film directed and produced by Steven Spielberg and starring Leonardo DiCaprio and Tom Hanks with Christopher Walken, Martin Sheen, Nathalie Baye, Amy Adams and James Brolin in supporting roles.', 'Остроумная погоня агента ФБР за юным гением афер Фрэнком Абигнейлом, успевшим побыть пилотом, врачом и адвокатом до 21 года.', 'https://www.imdb.com/title/tt0264464/', 'movie', null, array[(cat_map ->> 'Comedy')::uuid, (cat_map ->> 'Classics')::uuid, (cat_map ->> 'Top Rated')::uuid, (cat_map ->> 'DiCaprio')::uuid], 183
    );
  end if;

-- 4. Starter Collections (5 curated collections)
  select coalesce(jsonb_object_agg(lower(title), id::text), '{}'::jsonb) into mov_map from public.movies;

  if not exists (select 1 from public.collections where lower(name) = lower('Cannes & Oscar Hall of Fame')) then
    insert into public.collections (name, description, movie_ids) values (
      'Cannes & Oscar Hall of Fame', 'Palme d’Or and Academy Award triumphs across eras', array_remove(array[(mov_map ->> lower('Parasite'))::uuid, (mov_map ->> lower('Pulp Fiction'))::uuid, (mov_map ->> lower('Anatomy of a Fall'))::uuid, (mov_map ->> lower('The Pianist'))::uuid, (mov_map ->> lower('No Country for Old Men'))::uuid, (mov_map ->> lower('There Will Be Blood'))::uuid, (mov_map ->> lower('Oppenheimer'))::uuid, (mov_map ->> lower('The Godfather'))::uuid, (mov_map ->> lower('Amadeus'))::uuid, (mov_map ->> lower('Schindler''s List'))::uuid], null)
    );
  end if;
  if not exists (select 1 from public.collections where lower(name) = lower('Tarantino, Kubrick & Jarmusch')) then
    insert into public.collections (name, description, movie_ids) values (
      'Tarantino, Kubrick & Jarmusch', 'Signature cinema from three uncompromising visionaries', array_remove(array[(mov_map ->> lower('Pulp Fiction'))::uuid, (mov_map ->> lower('Inglourious Basterds'))::uuid, (mov_map ->> lower('Kill Bill: Vol. 1'))::uuid, (mov_map ->> lower('2001: A Space Odyssey'))::uuid, (mov_map ->> lower('The Shining'))::uuid, (mov_map ->> lower('A Clockwork Orange'))::uuid, (mov_map ->> lower('Eyes Wide Shut'))::uuid, (mov_map ->> lower('Paterson'))::uuid, (mov_map ->> lower('Only Lovers Left Alive'))::uuid, (mov_map ->> lower('Dead Man'))::uuid], null)
    );
  end if;
  if not exists (select 1 from public.collections where lower(name) = lower('Tech, Hackers & Mind-Benders')) then
    insert into public.collections (name, description, movie_ids) values (
      'Tech, Hackers & Mind-Benders', 'Code, AI, startups, and reality-warping thrillers', array_remove(array[(mov_map ->> lower('The Social Network'))::uuid, (mov_map ->> lower('Mr. Robot'))::uuid, (mov_map ->> lower('Severance'))::uuid, (mov_map ->> lower('Ex Machina'))::uuid, (mov_map ->> lower('The Imitation Game'))::uuid, (mov_map ->> lower('Steve Jobs'))::uuid, (mov_map ->> lower('The Matrix'))::uuid, (mov_map ->> lower('Inception'))::uuid, (mov_map ->> lower('Coherence'))::uuid, (mov_map ->> lower('Mr. Nobody'))::uuid], null)
    );
  end if;
  if not exists (select 1 from public.collections where lower(name) = lower('Masterpiece Animation & Disney')) then
    insert into public.collections (name, description, movie_ids) values (
      'Masterpiece Animation & Disney', 'Pixar, Ghibli, Disney, and modern animated gems', array_remove(array[(mov_map ->> lower('Spirited Away'))::uuid, (mov_map ->> lower('WALL·E'))::uuid, (mov_map ->> lower('Spider-Man: Into the Spider-Verse'))::uuid, (mov_map ->> lower('Soul'))::uuid, (mov_map ->> lower('Coco'))::uuid, (mov_map ->> lower('Ratatouille'))::uuid, (mov_map ->> lower('The Lion King'))::uuid, (mov_map ->> lower('Howl''s Moving Castle'))::uuid, (mov_map ->> lower('The Wild Robot'))::uuid, (mov_map ->> lower('Flow'))::uuid, (mov_map ->> lower('Klaus'))::uuid], null)
    );
  end if;
  if not exists (select 1 from public.collections where lower(name) = lower('Black Mirror Marathon')) then
    insert into public.collections (name, description, movie_ids) values (
      'Black Mirror Marathon', 'Essential standalone episodes for late-night debates', array_remove(array[(mov_map ->> lower('Black Mirror: White Christmas'))::uuid, (mov_map ->> lower('Black Mirror: Hang the DJ'))::uuid, (mov_map ->> lower('Black Mirror: The Entire History of You'))::uuid, (mov_map ->> lower('Black Mirror: Be Right Back'))::uuid, (mov_map ->> lower('Black Mirror: Fifteen Million Merits'))::uuid, (mov_map ->> lower('Black Mirror: Nosedive'))::uuid, (mov_map ->> lower('Black Mirror: Black Museum'))::uuid, (mov_map ->> lower('Black Mirror: Beyond the Sea'))::uuid, (mov_map ->> lower('Black Mirror: Hotel Reverie'))::uuid, (mov_map ->> lower('Black Mirror: Common People'))::uuid, (mov_map ->> lower('Black Mirror: Eulogy'))::uuid], null)
    );
  end if;
end $$;

commit;
