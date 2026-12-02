FROM php:8.3-fpm-alpine

WORKDIR /usr/share/nginx/html/admin-api

# Configure generous upload & import limits for CMS media/legacy sync
RUN { \
      echo "post_max_size = 24M"; \
      echo "upload_max_filesize = 12M"; \
      echo "memory_limit = 256M"; \
    } > /usr/local/etc/php/conf.d/mandaweb.ini

# Copy standalone PHP admin backend
COPY public/admin-api /usr/share/nginx/html/admin-api

# Create isolated writable data directory outside public webroot
RUN mkdir -p /var/www/mandaweb-data/sessions /var/www/mandaweb-data/uploads /var/www/mandaweb-data/logs \
    && chown -R www-data:www-data /var/www/mandaweb-data \
    && chmod -R 750 /var/www/mandaweb-data

EXPOSE 9000
CMD ["php-fpm", "-F"]
