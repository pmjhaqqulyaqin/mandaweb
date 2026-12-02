FROM php:8.3-fpm-alpine

WORKDIR /usr/share/nginx/html/admin-api

# Copy standalone PHP admin backend
COPY public/admin-api /usr/share/nginx/html/admin-api

# Create isolated writable data directory outside public webroot
RUN mkdir -p /var/www/mandaweb-data/sessions /var/www/mandaweb-data/uploads /var/www/mandaweb-data/logs \
    && chown -R www-data:www-data /var/www/mandaweb-data \
    && chmod -R 750 /var/www/mandaweb-data

EXPOSE 9000
CMD ["php-fpm", "-F"]
