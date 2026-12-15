package com.knackeredtv.android;

import static org.junit.Assert.*;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.StringReader;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;

@RunWith(RobolectricTestRunner.class)
public class MovieLoadingTest {
    @Test public void parsesMoviesAndSkipsUnusedData() throws Exception {
        String json = "[null,{\"stream_id\":123,\"name\":\"Film\",\"stream_icon\":\"https://img.test/1\","
                + "\"container_extension\":\"mkv\",\"rating\":\"7.5\",\"added\":\"1700000000\","
                + "\"unused\":{\"large\":[1,2,3]}},{\"stream_id\":\"456\",\"stream_icon\":null,"
                + "\"container_extension\":\"\",\"added\":\"bad\"},{\"name\":\"No ID\"}]";
        List<Media.Poster> movies = XtreamApi.readMovies(new StringReader(json));
        assertEquals(2, movies.size());
        assertEquals("123", movies.get(0).id);
        assertEquals("Film", movies.get(0).name);
        assertEquals("https://img.test/1", movies.get(0).image);
        assertEquals("mkv", movies.get(0).ext);
        assertEquals(7.5, movies.get(0).rating, 0.001);
        assertEquals(1700000000L, movies.get(0).added);
        assertEquals("Unnamed", movies.get(1).name);
        assertEquals("", movies.get(1).image);
        assertEquals("mp4", movies.get(1).ext);
        assertEquals(0, movies.get(1).added);
    }

    @Test public void rejectsTruncatedMovieList() throws Exception {
        assertThrows(java.io.IOException.class, () -> XtreamApi.readMovies(new StringReader("[{\"stream_id\":1}")));
    }

    @Test public void streamingResponseEnforcesByteLimit() throws Exception {
        byte[] bytes = "12345".getBytes(StandardCharsets.UTF_8);
        InputStream input = Http.limited(new ByteArrayInputStream(bytes), 4);
        byte[] buffer = new byte[4];
        assertEquals(4, input.read(buffer));
        assertThrows(IllegalStateException.class, input::read);
    }
}
