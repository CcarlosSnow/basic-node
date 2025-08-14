import express from 'express';
import { join } from 'node:path';
import cookieParser from 'cookie-parser';
import { createLogger, format, transports } from 'winston';

const concert_data = {
  concerts: [
    {
      id: 1,
      title: 'Symphonic Sunrise',
      date: '2024-01-15',
      venue: 'Concert Hall A',
      time: '19:00',
      description:
        'An evening of classical favorites featuring a full symphony and guest soloist.',
      price: 25.0,
    },
    {
      id: 2,
      title: 'Jazz Nights: Blue Sessions',
      date: '2024-02-02',
      venue: 'The Velvet Lounge',
      time: '21:30',
      description:
        'Late-night jazz standards with improvisations by local legends.',
      price: 15.0,
    },
    {
      id: 3,
      title: 'Rock Revival Tour',
      date: '2024-03-10',
      venue: 'Arena Central',
      time: '20:00',
      description:
        'High-energy rock anthems from the 80s and 90s—loud, live, and electric.',
      price: 30.0,
    },
  ],
};

const server = express();

const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.json()
  ),
  transports: [
    new transports.Console(),
    new transports.File({ filename: 'server.log' })
  ],
});

const logAll = function (req, res, next) {
  logger.info(`Request ${req.method} ${req.url}`);
  next();
};

const validateCartBody = function (req, res, next) {
  let id = req.body.id;
  let price = req.body.price;
  let currency = req.body.currency;
  if (!id || !price || !currency) {
    logger.info('Invalid cart data:', req.body);
    return res.status(400).send('Invalid cart data');
  }
  next();
};

server.use(express.json());
server.use(cookieParser());
server.use(express.static(join(process.cwd(), 'src', 'public')));
server.use(logAll);

server.set('view engine', 'ejs');
server.set('views', join(process.cwd(), 'src', 'public', 'views'));

server.get('/concerts', (req, res) => {
  try {
    res.status(200).render('concerts', { concerts: concert_data.concerts });
  } catch (error) {
    logger.error('Error fetching concert data:', error.stack);
    return res.status(500).send('Internal Server Error');
  }
});

function findConcertById(concerts, id) {
  return concerts.concerts.find((concert) => concert.id === parseInt(id));
}

server.get('/concerts/:id', (req, res) => {
  const id = req.params.id;
  const concert_object = findConcertById(concert_data, id);
  res.status(200).render('concert', { concert: concert_object });
});

server.post('/cart', validateCartBody, (req, res) => {
  let id = req.body.id;
  let price = req.body.price;
  let currency = req.body.currency;

  let cart;
  if (req.cookies.cart === undefined) {
    cart = [];
  } else {
    cart = JSON.parse(req.cookies.cart);
  }

  cart.push({ id, price, currency });

  res.cookie('cart', JSON.stringify(cart));
  res.status(200).send();
});

server.use((error, req, res, next) => {
  logger.error('Unhandled error:', error.stack);
  res.status(500).send('Internal Server Error');
});

server.listen(3000, () => {
  logger.info('Server is listening on port 3000');
});
