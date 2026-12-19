package com.ascent.solidus.ui;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Sends the application's client-side routes to {@code index.html} so that a page reload or a deep link works.
 * Replaces the rules of the former {@code WEB-INF/urlrewrite.xml}: one to seven path segments, each made of
 * lower-case letters and digits only.
 */
@Controller
public class SpaForwardingController
{

	private static final String S = "[a-z0-9]+";

	@GetMapping({
			"/{a:" + S + "}",
			"/{a:" + S + "}/{b:" + S + "}",
			"/{a:" + S + "}/{b:" + S + "}/{c:" + S + "}",
			"/{a:" + S + "}/{b:" + S + "}/{c:" + S + "}/{d:" + S + "}",
			"/{a:" + S + "}/{b:" + S + "}/{c:" + S + "}/{d:" + S + "}/{e:" + S + "}",
			"/{a:" + S + "}/{b:" + S + "}/{c:" + S + "}/{d:" + S + "}/{e:" + S + "}/{f:" + S + "}",
			"/{a:" + S + "}/{b:" + S + "}/{c:" + S + "}/{d:" + S + "}/{e:" + S + "}/{f:" + S + "}/{g:" + S + "}" })
	public String index()
	{
		return "forward:/index.html";
	}
}
