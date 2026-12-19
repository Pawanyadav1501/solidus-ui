package com.ascent.solidus.ui;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.web.error.ErrorPage;
import org.springframework.boot.web.error.ErrorPageRegistrar;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;

/**
 * Serves the Solidus AngularJS application (the contents of {@code WebContent}) as static resources.
 */
@SpringBootApplication
public class SolidusUiApplication
{

	public static void main(String[] args)
	{
		SpringApplication.run(SolidusUiApplication.class, args);
	}

	/** Same 404 page that {@code web.xml} used to declare. */
	@Bean
	public ErrorPageRegistrar errorPageRegistrar()
	{
		return registry -> registry.addErrorPages(new ErrorPage(HttpStatus.NOT_FOUND, "/errors/404.html"));
	}
}
